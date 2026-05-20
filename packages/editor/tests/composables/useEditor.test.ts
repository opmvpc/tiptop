import { describe, expect, it } from "vitest"
import { useEditor } from "../../src/composables/useEditor"

describe("useEditor", () => {
  it("mounts a headless editor and exposes derived state", () => {
    const target = document.createElement("div")
    const editor = useEditor({
      initialContent: "<p>Hello headless</p>",
    })

    editor.mount(target)

    expect(editor.isReady.value).toBe(true)
    expect(editor.content.value).toBe("<p>Hello headless</p>")
    expect(editor.isEmpty.value).toBe(false)
    expect(editor.charCount.value).toBe(14)
    expect(editor.wordCount.value).toBe(2)

    editor.destroy()
  })

  it("keeps content in sync when setContent is called", () => {
    const target = document.createElement("div")
    const editor = useEditor()

    editor.mount(target)
    editor.setContent("<p>Updated headless content</p>")

    expect(editor.content.value).toBe("<p>Updated headless content</p>")
    expect(editor.getContent()).toBe("<p>Updated headless content</p>")

    editor.destroy()
  })
})
