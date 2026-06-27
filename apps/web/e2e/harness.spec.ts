import { expect, test } from "playwright/test"

test("loads the game shell from production preview", async ({ page }) => {
  await page.goto("/")

  await expect(page.locator("#game-root")).toBeAttached()
  await expect(page.locator("#ui-root")).toBeAttached()
})
