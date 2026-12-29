import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { DEMO } from "./demo";

// These tests use a fresh, signed-out browser.
test.use({ storageState: { cookies: [], origins: [] } });

function localSupabase() {
  const out = execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const { API_URL, PUBLISHABLE_KEY } = JSON.parse(out.slice(out.indexOf("{")));
  return { url: API_URL as string, key: PUBLISHABLE_KEY as string };
}

test("signed-out visitors are sent to the login page", async ({ page }) => {
  for (const path of ["/", "/plan", "/more", "/items/new"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test("the data export needs a login", async ({ request }) => {
  const res = await request.get("/api/export", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers()["location"]).toContain("/login");
});

test("a wrong password is refused without saying which part was wrong", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(DEMO.email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password don't match.")).toBeVisible();
});

test("nobody can sign up, even by calling Supabase directly", async ({ request }) => {
  const { url, key } = localSupabase();
  const res = await request.post(`${url}/auth/v1/signup`, {
    headers: { apikey: key, "Content-Type": "application/json" },
    data: { email: "stranger@example.com", password: "a-long-password-123" },
  });
  expect(res.ok()).toBe(false);
  expect(await res.text()).toMatch(/signups not allowed/i);
});

test("the public key alone can't read any planner data", async ({ request }) => {
  const { url, key } = localSupabase();
  for (const table of ["items", "settings"]) {
    const res = await request.get(`${url}/rest/v1/${table}?select=*`, { headers: { apikey: key } });
    expect(res.ok(), `${table} should be refused`).toBe(false);
  }
});
