import { test, expect } from "@playwright/test";

test("public portfolio is uncached and recruiter mode is limited", async ({ page }) => {
  const response = await page.goto("/work");
  expect(response?.headers()["cache-control"]).toContain("no-store");
  await expect(page.getByRole("heading", { name: /Follow the decisions/ })).toBeVisible();
  await page.getByRole("link", { name: "Recruiter mode" }).click();
  await expect(page.getByRole("heading", { name: /The short version/ })).toBeVisible();
  expect(await page.locator(".recruiter-cases > li").count()).toBeLessThanOrEqual(3);
  await expect(page).toHaveTitle(/Published work/);
});

test("unknown case and file cannot be read anonymously", async ({ page, request }) => {
  await page.goto("/work/phase3-nonexistent-case-9acb1");
  await expect(page.getByRole("heading", { name: "This page isn’t here." })).toBeVisible();
  const result = await request.get("/work/phase3-nonexistent-case-9acb1/files/33333333-3333-4333-8333-333333333333");
  expect(result.status()).toBe(404);
  expect(result.headers()["cache-control"]).toContain("no-store");
});

test("public work views fit 360px with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/work", "/work?mode=recruiter"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Loading the work…" })).toHaveCount(0);
    await expect(page.locator("main h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.screenshot({ path: "test-results/recruiter-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/work");
  await expect(page.getByRole("heading", { name: /Follow the decisions/ })).toBeVisible();
  await page.screenshot({ path: "test-results/work-desktop.png", fullPage: true });
});
