import type { ComputedRef, Ref, ShallowRef } from "vue"
import { computed, onBeforeUnmount, ref, shallowRef } from "vue"
import type { EditorAdapter } from "../adapters/EditorAdapter"
import { TiptapAdapter } from "../adapters/TiptapAdapter"
import type { EditorContent, EditorOutputFormat, EditorPreset } from "../types/public"

export interface UseEditorOptions {
  preset?: EditorPreset
  output?: EditorOutputFormat
  initialContent?: EditorContent
  editable?: boolean
  autofocus?: boolean | "start" | "end"
  placeholder?: string
  adapter?: EditorAdapter
}

export interface UseEditorReturn {
  editor: EditorAdapter
  element: ShallowRef<HTMLElement | null>
  content: Ref<EditorContent>
  isReady: Ref<boolean>
  isEmpty: ComputedRef<boolean>
  charCount: ComputedRef<number>
  wordCount: ComputedRef<number>
  mount: (target: HTMLElement) => void
  focus: (position?: "start" | "end" | number) => void
  blur: () => void
  clear: () => void
  getContent: (format?: EditorOutputFormat) => EditorContent
  setContent: (nextContent: EditorContent, format?: EditorOutputFormat) => void
  destroy: () => void
}

export function useEditor(options: UseEditorOptions = {}): UseEditorReturn {
  const adapter = options.adapter ?? new TiptapAdapter()
  const output = options.output ?? "html"
  const content = ref<EditorContent>(options.initialContent ?? "")
  const isReady = ref(false)
  const stateVersion = ref(0)
  const element = shallowRef<HTMLElement | null>(null)

  const bumpState = () => {
    stateVersion.value += 1
  }

  adapter.on("change", (payload) => {
    content.value = payload.content
    bumpState()
  })

  const mount = (target: HTMLElement) => {
    element.value = target
    adapter.mount({
      element: target,
      content: content.value,
      format: output,
      editable: options.editable ?? true,
      autofocus: options.autofocus ?? false,
      placeholder: options.placeholder ?? "",
      preset: options.preset ?? "cms",
    })
    isReady.value = true
    bumpState()
  }

  const getState = () => {
    stateVersion.value
    return isReady.value ? adapter.getState() : null
  }

  const setContent = (nextContent: EditorContent, format: EditorOutputFormat = output) => {
    adapter.setContent(nextContent, format)
    content.value = adapter.getContent(format)
    bumpState()
  }

  const destroy = () => {
    adapter.destroy()
    isReady.value = false
    element.value = null
    bumpState()
  }

  onBeforeUnmount(destroy)

  return {
    editor: adapter,
    element,
    content,
    isReady,
    isEmpty: computed(() => getState()?.isEmpty ?? true),
    charCount: computed(() => getState()?.charCount ?? 0),
    wordCount: computed(() => getState()?.wordCount ?? 0),
    mount,
    focus: (position?: "start" | "end" | number) => adapter.focus(position),
    blur: () => adapter.blur(),
    clear: () => {
      adapter.clear()
      content.value = adapter.getContent(output)
      bumpState()
    },
    getContent: (format: EditorOutputFormat = output) => adapter.getContent(format),
    setContent,
    destroy,
  }
}
