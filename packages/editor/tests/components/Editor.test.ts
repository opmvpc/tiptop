import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import Editor from "../../src/components/Editor.vue"
import type { EditorAPI } from "../../src/types/public"

const flushEditor = async () => {
  await Promise.resolve()
  await Promise.resolve()
}

describe("Editor", () => {
  it("mounts the Tiptap surface and emits ready with the public API", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
      },
    })

    await flushEditor()

    expect(wrapper.find("[contenteditable]").exists()).toBe(true)
    expect(wrapper.emitted("ready")?.[0]?.[0]).toMatchObject({
      focus: expect.any(Function),
      getContent: expect.any(Function),
      setContent: expect.any(Function),
    })
  })

  it("exposes EditorAPI without exposing the raw Tiptap editor", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
      },
    })

    await flushEditor()

    const api = wrapper.vm as unknown as EditorAPI & { getTiptapEditor?: unknown }

    expect(api.getContent()).toBe("<p>Hello Tiptop</p>")
    expect(api.getTiptapEditor).toBeUndefined()
  })

  it("emits v-model updates when public API changes content", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
      },
    })

    await flushEditor()

    const api = wrapper.vm as unknown as EditorAPI
    api.setContent("<p>Updated content</p>")

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["<p>Updated content</p>"])
  })

  it("syncs external modelValue changes into the editor", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
      },
    })

    await flushEditor()
    await wrapper.setProps({ modelValue: "<p>External update</p>" })
    await flushEditor()

    const api = wrapper.vm as unknown as EditorAPI

    expect(api.getContent()).toBe("<p>External update</p>")
  })

  it("respects disabled state through the public API", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
        disabled: true,
      },
    })

    await flushEditor()

    const api = wrapper.vm as unknown as EditorAPI

    expect(api.getContent()).toBe("<p>Hello Tiptop</p>")
    expect(wrapper.find("[contenteditable='false']").exists()).toBe(true)
  })

  it("renders the top toolbar buttons", async () => {
    const wrapper = mount(Editor, {
      props: {
        modelValue: "<p>Hello Tiptop</p>",
        layout: "top",
      },
    })

    await flushEditor()

    expect(wrapper.find("button[aria-label='Bold']").exists()).toBe(true)
    expect(wrapper.find("button[aria-label='Heading 1']").exists()).toBe(true)
    expect(wrapper.find("button[aria-label='Bullet list']").exists()).toBe(true)
  })
})
