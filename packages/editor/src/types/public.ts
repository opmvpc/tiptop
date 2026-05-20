/**
 * Built-in feature bundles exposed by the component.
 */
export type EditorPreset = "dashboard" | "cms" | "comment"

/**
 * Toolbar placement strategy.
 */
export type ToolbarLayout = "top" | "bottom" | "floating" | "bubble" | "none"

/**
 * Serialization format used by v-model and public content methods.
 */
export type EditorOutputFormat = "html" | "json" | "markdown"

/**
 * Visual theme token set.
 */
export type EditorTheme = "light" | "dark" | "system"

/**
 * Built-in UI locale.
 */
export type EditorLocale = "fr" | "en"

/**
 * Opaque JSON document shape. It intentionally does not expose Tiptap or ProseMirror types.
 */
export type EditorJSON = {
  version: 1
  content: Record<string, unknown>
}

/**
 * Content accepted by public APIs.
 */
export type EditorContent = string | EditorJSON

/**
 * Payload emitted after content changes.
 */
export interface EditorChangePayload {
  content: EditorContent
  format: EditorOutputFormat
  isEmpty: boolean
  charCount: number
  wordCount: number
}

/**
 * Payload emitted after a successful autosave.
 */
export interface EditorSavePayload {
  content: EditorContent
  format: EditorOutputFormat
}

export type UploadCallback = (result: UploadResult) => void

export type UploadResult = UploadSuccessResult | UploadErrorResult

export interface UploadSuccessResult {
  url: string
  alt?: string
}

export interface UploadErrorResult {
  error: string
}

export type ValidateCallback = (result: ValidateResult) => void

export interface ValidateResult {
  valid: boolean
  normalizedUrl?: string
  target?: "_blank" | "_self" | "_parent" | "_top"
  rel?: string
  error?: string
}

export interface AutosaveConfig {
  /**
   * Debounce interval in milliseconds.
   */
  interval: number
  /**
   * Run autosave immediately after mount.
   */
  immediate?: boolean
  /**
   * Maximum retry attempts after a save failure.
   */
  retries?: number
  /**
   * Save handler provided by the consumer.
   */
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

export interface EditorMessages {
  toolbar?: Partial<Record<ToolbarItem["id"], string>>
  placeholder?: string
  saving?: string
  saved?: string
  saveError?: string
  imageUploadError?: string
  linkValidationError?: string
}

export interface EditorCommands {
  focus(position?: "start" | "end" | number): void
  blur(): void
  clear(): void
  undo(): void
  redo(): void
}

export interface EditorState {
  isEmpty: boolean
  isFocused: boolean
  isEditable: boolean
  isDirty: boolean
  canUndo: boolean
  canRedo: boolean
  charCount: number
  wordCount: number
}

export interface ToolbarSlotProps {
  commands: EditorCommands
  state: EditorState
}

export interface BottomBarSlotProps {
  charCount: number
  wordCount: number
  isDirty: boolean
}

export interface EditorSlots {
  toolbar?: (props: ToolbarSlotProps) => unknown
  "toolbar-extra"?: (props: ToolbarSlotProps) => unknown
  "bottom-bar"?: (props: BottomBarSlotProps) => unknown
  "empty-state"?: () => unknown
}

export interface EditorEmitPayloads {
  "update:modelValue": EditorContent
  change: EditorChangePayload
  focus: FocusEvent
  blur: FocusEvent
  "image-upload": [file: File, callback: UploadCallback]
  "link-validate": [url: string, callback: ValidateCallback]
  save: EditorSavePayload
  ready: EditorAPI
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
  messages?: EditorMessages
  disabled?: boolean
  autosave?: AutosaveConfig | false
  sanitize?: boolean | SanitizeConfig
  debounce?: number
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
