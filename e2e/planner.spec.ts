import { expect, test, type Page } from "@playwright/test";

const unique = (label: string) => `${label} ${Date.now().toString(36)}`;

async function addItem(page: Page, opts: { type?: string; title: string; minutes?: string; start?: string; end?: string }) {
  await page.goto("/");
  await page.getByRole("link", { name: "Add to today" }).click();
  await expect(page.getByRole("heading", { name: "New item" })).toBeVisible();
  if (opts.type) await page.getByText(opts.type, { exact: true }).click();
  await page.getByLabel("Title").fill(opts.title);
  if (opts.minutes) await page.getByLabel(/Estimated minutes/).fill(opts.minutes);
  if (opts.start) await page.getByLabel("Starts").fill(opts.start);
  if (opts.end) await page.getByLabel("Ends").fill(opts.end);
  await page.getByRole("button", { name: "Add" }).click();
}

test("add a task, tick it off, and it stays done after a reload", async ({ page }) => {
  const title = unique("E2E task");
  await addItem(page, { title, minutes: "25" });

  await expect(page).toHaveURL("/");
  const box = page.getByRole("checkbox", { name: `Mark done: ${title}` });
  await expect(box).toBeVisible();

  await box.click();
  await expect(page.getByRole("checkbox", { name: `Mark not done: ${title}` })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("checkbox", { name: `Mark not done: ${title}` })).toHaveAttribute("aria-checked", "true");
});

test("edit a task and move it to tomorrow", async ({ page }) => {
  const title = unique("Move me");
  await addItem(page, { title });

  await page.getByRole("link", { name: title }).click();
  await expect(page.getByRole("heading", { name: "Edit" })).toBeVisible();
  const day = page.getByLabel("Date");
  const today = await day.inputValue();
  const [y, m, d] = today.split("-").map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  await page.getByLabel("Title").fill(`${title} (moved)`);
  await day.fill(tomorrow);
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText(`${title} (moved)`)).toHaveCount(0);

  await page.getByRole("link", { name: "Plan", exact: true }).click();
  const tomorrowSection = page.locator("section").filter({ has: page.getByRole("heading", { name: "Tomorrow" }) });
  await expect(tomorrowSection.getByText(`${title} (moved)`)).toBeVisible();
});

test("a shift needs both times, and an overnight shift ends the next day", async ({ page }) => {
  const title = unique("Night shift");
  await addItem(page, { type: "Shift", title, start: "22:00" });
  await expect(page.getByText("Add an end time")).toBeVisible();
  // Nothing typed is lost after a validation error.
  await expect(page.getByLabel("Title")).toHaveValue(title);
  await expect(page.getByLabel("Starts")).toHaveValue("22:00");
  await expect(page.getByRole("radio", { name: "Shift" })).toBeChecked();

  await page.getByLabel("Ends").fill("06:00");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page).toHaveURL("/");

  const row = page.getByRole("link", { name: new RegExp(title) });
  await expect(row).toContainText(/10:00\s?p\.?m\.?/i);
  await expect(row).toContainText(/6:00\s?a\.?m\.?/i);
});

test("delete an item", async ({ page }) => {
  const title = unique("Delete me");
  await addItem(page, { title });
  await page.getByRole("link", { name: title }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByText(title)).toHaveCount(0);
});

test("added on the phone, visible on the laptop", async ({ page, browser }) => {
  const title = unique("Cross-device");
  await addItem(page, { title });
  await expect(page.getByText(title)).toBeVisible();

  // A second, separate browser at laptop size, signed in as the same user.
  const laptop = await browser.newContext({ viewport: { width: 1280, height: 800 }, storageState: "e2e/.auth/demo.json" });
  const laptopPage = await laptop.newPage();
  await laptopPage.goto("/");
  await expect(laptopPage.getByText(title)).toBeVisible();
  await laptop.close();
});

test("the tab bar reaches every section", async ({ page }) => {
  await page.goto("/");
  for (const [tab, heading] of [
    ["Plan", "Plan"],
    ["Goals", "Goals"],
    ["Money", "Money"],
    ["More", "More"],
  ]) {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: tab }).click();
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});
