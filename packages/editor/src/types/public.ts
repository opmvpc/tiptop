export type EditorPreset = "dashboard" | "cms" | "comment"

export type ToolbarLayout = "top" | "bottom" | "floating" | "bubble" | "none"

export type EditorOutputFormat = "html" | "json" | "markdown"

export type EditorTheme = "light" | "dark" | "system"

export type EditorLocale = "fr" | "en"

export type EditorContent = string | Record<string, unknown>

export interface AutosaveConfig {
  interval: number
  immediate?: boolean
  onSave: (content: EditorContent, format: EditorOutputFormat) => Promise<void> | void
}

export interface SanitizeConfig {
  allowedTags?: string[]
  allowedAttributes?: Record<string, string[]>
}

export interface ToolbarItem {
  id: string
  label: string
}

export interface EditorProps {
  modelValue?: EditorContent
  preset?: EditorPreset
  layout?: ToolbarLayout
  theme?: EditorTheme
  output?: EditorOutputFormat
  placeholder?: string
  editable?: boolean
  autofocus?: boolean | "start" | "end"
  maxLength?: number
  locale?: EditorLocale
  disabled?: boolean
  autosave?: AutosaveConfig | false
  sanitize?: boolean | SanitizeConfig
  class?: string
  toolbarItems?: ToolbarItem[]
}

export interface EditorAPI {
  focus(position?: "start" | "end" | number): void
  blur(): void
  clear(): void
  getContent(format?: EditorOutputFormat): EditorContent
  setContent(content: EditorContent, format?: EditorOutputFormat): void
  getCharacterCount(): number
  getWordCount(): number
  isEmpty(): boolean
  isFocused(): boolean
  canUndo(): boolean
  canRedo(): boolean
  undo(): void
  redo(): void
  destroy(): void
}
