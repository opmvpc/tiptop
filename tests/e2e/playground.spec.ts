import { expect, test } from "@playwright/test"

test("playground renders the editor shell", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText("Tiptop Playground")).toBeVisible()
  await expect(page.getByRole("toolbar")).toBeVisible()
})
