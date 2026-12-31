import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("probate evidence, inventory, export and blocked approval", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mabel Rowan estate" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Family property" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Draft request" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Correspondence draft" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(
    page.getByRole("button", { name: "Record demo approval" }),
  ).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export draft" }).click();
  expect((await download).suggestedFilename()).toBe("EP-003-draft-matter.json");
});
test("testate approval invalidated by edit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Eleanor Vale estate/ }).click();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await page
    .getByLabel("Review rationale")
    .fill("Synthetic file review completed");
  await page.getByRole("button", { name: "Record demo approval" }).click();
  await expect(
    page.getByText("Demo practitioner approval recorded."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page
    .getByLabel("Matter notes (fictional only)")
    .fill("Changed synthetic detail");
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(page.getByText("Superseded")).toBeVisible();
});
test("LPA and accounts show actionable findings", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Iris Fen · LP1F/ }).click();
  await page.getByRole("button", { name: "Signing checks" }).click();
  await expect(
    page.getByRole("heading", { name: "Signing sequence" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Review & approval/ }).click();
  await expect(
    page.getByRole("heading", { name: "Signing order conflict" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Vale estate · accounts/ }).click();
  await page.getByRole("button", { name: "Ledger", exact: true }).click();
  await expect(page.getByText("-£500.00")).toBeVisible();
  await page.getByLabel("Statement closing cash (GBP)").fill("10000");
  await expect(page.getByText("£0.00", { exact: true })).toBeVisible();
});
test("mobile navigation and no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Wills 1" }).click();
  await expect(
    page.getByRole("heading", { name: "Nora Lake · will instructions" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("automated accessibility scan of overview", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
test("review viewport and actual rendered navigation", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mabel Rowan estate" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Assist", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Evidence-linked assistance" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.screenshot({
    path: testInfo.outputPath("desktop.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("mobile.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
