<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import type { EditorAdapterChangePayload } from "../adapters/EditorAdapter"
import { TiptapAdapter } from "../adapters/TiptapAdapter"
import type { EditorAPI, EditorChangePayload, EditorContent, EditorProps } from "../types/public"
import { topToolbarItems } from "./toolbarItems"

const props = withDefaults(defineProps<EditorProps>(), {
  modelValue: "",
  preset: "cms",
  layout: "top",
  theme: "system",
  output: "html",
  placeholder: "",
  editable: true,
  autofocus: false,
  locale: "en",
  disabled: false,
  autosave: false,
  sanitize: true,
})

const emit = defineEmits<{
  "update:modelValue": [value: EditorContent]
  change: [payload: EditorChangePayload]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  ready: [api: EditorAPI]
}>()

const editorElement = ref<HTMLElement | null>(null)
const adapter = new TiptapAdapter()
const isMounted = ref(false)
const isApplyingExternalContent = ref(false)
const stateVersion = ref(0)
const toolbarItems = topToolbarItems

const isEditable = computed(() => props.editable && !props.disabled)

const getAdapterContent = () => adapter.getContent(props.output)

const refreshState = () => {
  stateVersion.value += 1
}

const isToolbarItemActive = (item: (typeof topToolbarItems)[number]) => {
  stateVersion.value
  return isMounted.value ? adapter.isCommandActive(item.command, item.payload) : false
}

const canRunToolbarItem = (item: (typeof topToolbarItems)[number]) => {
  stateVersion.value
  return isMounted.value && isEditable.value
    ? adapter.canRunCommand(item.command, item.payload)
    : false
}

const runToolbarItem = (item: (typeof topToolbarItems)[number]) => {
  if (!canRunToolbarItem(item)) {
    return
  }

  adapter.runCommand(item.command, item.payload)
  emitCurrentContent()
  refreshState()
}

const emitCurrentContent = (changePayload?: EditorAdapterChangePayload) => {
  const content = changePayload?.content ?? getAdapterContent()
  emit("update:modelValue", content)

  if (changePayload) {
    emit("change", changePayload)
  }
}

const api: EditorAPI = {
  focus: (position) => adapter.focus(position),
  blur: () => adapter.blur(),
  clear: () => {
    adapter.clear()
    emitCurrentContent()
  },
  getContent: (format) => adapter.getContent(format ?? props.output),
  setContent: (content, format) => {
    adapter.setContent(content, format ?? props.output)
    emitCurrentContent()
  },
  getCharacterCount: () => adapter.getState().charCount,
  getWordCount: () => adapter.getState().wordCount,
  isEmpty: () => adapter.getState().isEmpty,
  isFocused: () => adapter.getState().isFocused,
  canUndo: () => adapter.getState().canUndo,
  canRedo: () => adapter.getState().canRedo,
  undo: () => {
    adapter.undo()
    emitCurrentContent()
  },
  redo: () => {
    adapter.redo()
    emitCurrentContent()
  },
  destroy: () => adapter.destroy(),
}

adapter.on("change", (payload) => {
  if (isApplyingExternalContent.value) {
    return
  }

  emitCurrentContent(payload)
  refreshState()
})
adapter.on("focus", (event) => emit("focus", event))
adapter.on("blur", (event) => emit("blur", event))

onMounted(() => {
  if (!editorElement.value) {
    return
  }

  adapter.mount({
    element: editorElement.value,
    content: props.modelValue,
    format: props.output,
    editable: isEditable.value,
    autofocus: props.autofocus,
    placeholder: props.placeholder,
    preset: props.preset,
  })

  isMounted.value = true
  refreshState()
  emit("ready", api)
})

onBeforeUnmount(() => {
  adapter.destroy()
})

watch(
  () => props.modelValue,
  async (nextValue) => {
    if (!isMounted.value || nextValue === getAdapterContent()) {
      return
    }

    isApplyingExternalContent.value = true
    adapter.setContent(nextValue, props.output)
    await nextTick()
    isApplyingExternalContent.value = false
  },
)

watch(isEditable, (editable) => {
  if (isMounted.value) {
    adapter.updateOptions({ editable })
    refreshState()
  }
})

watch(
  () => props.placeholder,
  (placeholder) => {
    if (isMounted.value) {
      adapter.updateOptions({ placeholder })
    }
  },
)

defineExpose(api)
</script>

<template>
  <div class="tiptop-editor" :data-editor-theme="theme">
    <div v-if="layout === 'top'" class="tiptop-editor__toolbar" role="toolbar" aria-label="Editor toolbar">
      <button
        v-for="item in toolbarItems"
        :key="item.id"
        class="tiptop-editor__toolbar-button"
        :class="{ 'tiptop-editor__toolbar-button--active': isToolbarItemActive(item) }"
        type="button"
        :title="item.title"
        :aria-label="item.title"
        :aria-pressed="isToolbarItemActive(item)"
        :disabled="!canRunToolbarItem(item)"
        @click="runToolbarItem(item)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="tiptop-editor__surface">
      <div ref="editorElement" class="tiptop-editor__content" />
    </div>
  </div>
</template>
