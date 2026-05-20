import { expect, test } from "@playwright/test"

test("playground renders the editor shell", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText("Tiptop Playground")).toBeVisible()
  await expect(page.getByRole("toolbar")).toBeVisible()
})

test("playground syncs typed editor content to v-model output", async ({ page }) => {
  await page.goto("/")

  const editor = page.locator(".tiptop-editor__content [contenteditable]")
  await editor.fill("Hello from Playwright")

  await expect(page.getByTestId("editor-output")).toContainText("<p>Hello from Playwright</p>")
})

test("playground applies bold formatting from the toolbar", async ({ page }) => {
  await page.goto("/")

  await page.getByRole("button", { name: "Bold" }).click()
  await page.locator(".tiptop-editor__content [contenteditable]").fill("Bold text")

  await expect(page.getByTestId("editor-output")).toContainText("<p><strong>Bold text</strong></p>")
})
