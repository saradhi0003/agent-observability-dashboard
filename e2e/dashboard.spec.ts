import { expect, test } from "@playwright/test";

test("overview loads synthetic traces and headline metrics", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Fleet health" })).toBeVisible();
  await expect(page.getByTestId("kpi-p50")).toContainText("p50 latency");
  await expect(page.getByTestId("kpi-p95")).toContainText("p95 latency");
  await expect(page.getByTestId("kpi-cost")).toContainText("Token cost");
  await expect(page.getByTestId("kpi-eval")).toContainText("Eval pass rate");
  await expect(page.getByTestId("latency-chart")).toBeVisible();
  await expect(page.getByTestId("session-table")).toBeVisible();
});

test("filters sessions by agent and opens a waterfall", async ({ page }) => {
  await page.goto("/sessions");
  await page.getByTestId("filter-agent").selectOption("tide-concierge");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/agent=tide-concierge/);
  await expect(page.getByTestId("session-row").first()).toBeVisible();
  await page.getByTestId("session-row").first().getByRole("link").click();
  await expect(page.getByTestId("trace-detail")).toBeVisible();
  await expect(page.getByTestId("waterfall")).toBeVisible();
  await expect(page.getByTestId("waterfall-row").first()).toBeVisible();
});

test("failure view lists failed sessions", async ({ page }) => {
  await page.goto("/failures");
  await expect(page.getByTestId("failures-view")).toBeVisible();
  await expect(page.getByTestId("kpi-failure-count")).toBeVisible();
  await expect(page.getByTestId("session-row").first()).toBeVisible();
  await expect(
    page.getByTestId("session-row").first().getByText("Failed"),
  ).toBeVisible();
});
