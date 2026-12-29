import { expect, test as setup } from "@playwright/test";
import { DEMO } from "./demo";

setup("sign in as the demo user", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(DEMO.email);
  await page.getByLabel("Password").fill(DEMO.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Schedule", { exact: true })).toBeVisible();
  await page.context().storageState({ path: "e2e/.auth/demo.json" });
});
