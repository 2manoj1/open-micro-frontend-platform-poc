import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/dashboard",
  "/dashboard/composition",
  "/dashboard/customer",
  "/dashboard/billing",
  "/dashboard/analytics",
  "/dashboard/admin",
  "/dashboard/ai-assistant",
  "/dashboard/mcp-demo",
  "/dashboard/vue-commerce",
  "/dashboard/angular-ops",
  "/dashboard/design-system",
  "/dashboard/knowledge",
];

test.describe("Platform Screenshots", () => {
  routes.forEach((route) => {
    test(route, async ({ page }) => {
      await page.goto(route);

      await page.waitForLoadState("networkidle");
      await expect(page.getByText("Micro App Error Fallback")).toHaveCount(0);

      const file = route === "/" ? "landing" : route.replace(/\//g, "-");

      await page.screenshot({
        path: `screenshots/${file}.png`,
        fullPage: true,
      });
    });
  });
});
