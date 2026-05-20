import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import type { EditorAdapter, EditorAdapterMountOptions } from "../../src/adapters/EditorAdapter"

const createMockAdapter = (): EditorAdapter => {
  let mounted = false
  let content: EditorAdapterMountOptions["content"] = ""

  return {
    mount: (options) => {
      mounted = true
      content = options.content
    },
    updateOptions: () => {},
    getState: () => ({
      isEmpty: content === "",
      isFocused: false,
      isEditable: true,
      canUndo: false,
      canRedo: false,
      charCount: typeof content === "string" ? content.length : 0,
      wordCount:
        typeof content === "string" && content.length > 0 ? content.split(/\s+/).length : 0,
      activeCommands: {},
    }),
    getContent: () => content,
    setContent: (nextContent) => {
      content = nextContent
    },
    focus: () => {},
    blur: () => {},
    clear: () => {
      content = ""
    },
    runCommand: () => {},
    canRunCommand: () => mounted,
    isCommandActive: () => false,
    undo: () => {},
    redo: () => {},
    destroy: () => {
      mounted = false
    },
    on: () => () => {},
  }
}

describe("EditorAdapter", () => {
  it("defines a Tiptap-free contract for editor implementations", () => {
    const adapter = createMockAdapter()
    const element = document.createElement("div")

    adapter.mount({
      element,
      content: "Hello Tiptop",
      format: "html",
      editable: true,
      autofocus: false,
      placeholder: "",
      preset: "cms",
    })

    expect(adapter.getContent()).toBe("Hello Tiptop")
    expect(adapter.getState()).toMatchObject({
      isEmpty: false,
      canUndo: false,
      canRedo: false,
    })
    expect(adapter.canRunCommand("bold")).toBe(true)
  })

  it("does not import Tiptap from the adapter boundary", async () => {
    const adapterSource = await readFile(
      join(process.cwd(), "src", "adapters", "EditorAdapter.ts"),
      "utf8",
    )

    expect(adapterSource).not.toContain("@tiptap/")
  })
})
