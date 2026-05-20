import type { EditorContent, EditorOutputFormat, EditorPreset } from "../types/public"

export type EditorAdapterEventName = "change" | "focus" | "blur" | "ready" | "destroy"

export type EditorAdapterCommandName =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "heading"
  | "blockquote"
  | "bulletList"
  | "orderedList"
  | "link"
  | "image"
  | "table"
  | "undo"
  | "redo"
  | "textAlign"
  | "clearFormatting"

export interface EditorAdapterChangePayload {
  content: EditorContent
  format: EditorOutputFormat
  isEmpty: boolean
  charCount: number
  wordCount: number
}

export interface EditorAdapterState {
  isEmpty: boolean
  isFocused: boolean
  isEditable: boolean
  canUndo: boolean
  canRedo: boolean
  charCount: number
  wordCount: number
  activeCommands: Partial<Record<EditorAdapterCommandName, boolean>>
}

export interface EditorAdapterMountOptions {
  element: HTMLElement
  content: EditorContent
  format: EditorOutputFormat
  editable: boolean
  autofocus: boolean | "start" | "end"
  placeholder: string
  preset: EditorPreset
}

export interface EditorAdapterUpdateOptions {
  editable?: boolean
  placeholder?: string
}

export interface EditorAdapterCommandPayload {
  href?: string
  src?: string
  alt?: string
  level?: 1 | 2 | 3
  align?: "left" | "center" | "right" | "justify"
}

export type EditorAdapterEventPayloads = {
  change: EditorAdapterChangePayload
  focus: FocusEvent
  blur: FocusEvent
  ready: EditorAdapter
  destroy: undefined
}

export type EditorAdapterEventHandler<TEvent extends EditorAdapterEventName> = (
  payload: EditorAdapterEventPayloads[TEvent],
) => void

export interface EditorAdapter {
  mount(options: EditorAdapterMountOptions): void
  updateOptions(options: EditorAdapterUpdateOptions): void
  getState(): EditorAdapterState
  getContent(format?: EditorOutputFormat): EditorContent
  setContent(content: EditorContent, format?: EditorOutputFormat): void
  focus(position?: "start" | "end" | number): void
  blur(): void
  clear(): void
  runCommand(command: EditorAdapterCommandName, payload?: EditorAdapterCommandPayload): void
  canRunCommand(command: EditorAdapterCommandName, payload?: EditorAdapterCommandPayload): boolean
  isCommandActive(command: EditorAdapterCommandName, payload?: EditorAdapterCommandPayload): boolean
  undo(): void
  redo(): void
  destroy(): void
  on<TEvent extends EditorAdapterEventName>(
    eventName: TEvent,
    handler: EditorAdapterEventHandler<TEvent>,
  ): () => void
}
