import { describe, expect, it } from "vitest"
import type { EditorAdapterChangePayload } from "../../src/adapters/EditorAdapter"
import { TiptapAdapter } from "../../src/adapters/TiptapAdapter"

const mountAdapter = (content = "<p>Hello Tiptop</p>") => {
  const adapter = new TiptapAdapter()
  const element = document.createElement("div")

  adapter.mount({
    element,
    content,
    format: "html",
    editable: true,
    autofocus: false,
    placeholder: "Write something",
  })

  return { adapter, element }
}

describe("TiptapAdapter", () => {
  it("wraps a Tiptap editor without exposing the raw instance", () => {
    const { adapter, element } = mountAdapter()

    expect(adapter.getContent()).toBe("<p>Hello Tiptop</p>")
    expect(element.querySelector(".tiptap")).not.toBeNull()
    expect(typeof (adapter as { getTiptapEditor?: unknown }).getTiptapEditor).toBe("undefined")

    adapter.destroy()
  })

  it("updates content and reports derived state", () => {
    const { adapter } = mountAdapter()

    adapter.setContent("<p>Hello brave new editor</p>")

    expect(adapter.getContent()).toBe("<p>Hello brave new editor</p>")
    expect(adapter.getState()).toMatchObject({
      isEmpty: false,
      isEditable: true,
      charCount: 22,
      wordCount: 4,
    })

    adapter.destroy()
  })

  it("runs supported StarterKit commands", () => {
    const { adapter } = mountAdapter()

    expect(adapter.canRunCommand("bold")).toBe(true)
    adapter.runCommand("bold")

    expect(adapter.isCommandActive("bold")).toBe(true)

    adapter.destroy()
  })

  it("emits change and destroy events", () => {
    const { adapter } = mountAdapter()
    const changes: EditorAdapterChangePayload[] = []
    let destroyed = false

    adapter.on("change", (payload) => {
      changes.push(payload)
    })
    adapter.on("destroy", () => {
      destroyed = true
    })

    adapter.clear()
    adapter.destroy()

    expect(changes.at(-1)).toMatchObject({
      content: "<p></p>",
      format: "html",
      isEmpty: true,
      charCount: 0,
      wordCount: 0,
    })
    expect(destroyed).toBe(true)
  })

  it("keeps unsupported Phase 1 commands disabled until their extensions exist", () => {
    const { adapter } = mountAdapter()

    expect(adapter.canRunCommand("underline")).toBe(false)
    expect(adapter.canRunCommand("image")).toBe(false)
    expect(adapter.canRunCommand("table")).toBe(false)

    adapter.destroy()
  })
})
