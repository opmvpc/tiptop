<script setup lang="ts">
import type { EditorAPI, EditorProps } from "../types/public"

withDefaults(defineProps<EditorProps>(), {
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

const api: EditorAPI = {
  focus: () => {},
  blur: () => {},
  clear: () => {},
  getContent: () => "",
  setContent: () => {},
  getCharacterCount: () => 0,
  getWordCount: () => 0,
  isEmpty: () => true,
  isFocused: () => false,
  canUndo: () => false,
  canRedo: () => false,
  undo: () => {},
  redo: () => {},
  destroy: () => {},
}

defineExpose(api)
</script>

<template>
  <div class="tiptop-editor" :data-editor-theme="theme">
    <div v-if="layout !== 'none'" class="tiptop-editor__toolbar" role="toolbar">
      <span class="tiptop-editor__toolbar-placeholder">Tiptop</span>
    </div>
    <div class="tiptop-editor__surface">
      <p v-if="!modelValue" class="tiptop-editor__placeholder">{{ placeholder }}</p>
      <div v-else class="tiptop-editor__content">{{ modelValue }}</div>
    </div>
  </div>
</template>
