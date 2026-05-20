import Editor from "./components/Editor.vue"
import "./themes/style.css"

export { useEditor } from "./composables/useEditor"
export type {
  EditorAPI,
  EditorOutputFormat,
  EditorPreset,
  EditorProps,
  ToolbarLayout,
} from "./types/public"
export { Editor }
