import type {
  EditorAdapterCommandName,
  EditorAdapterCommandPayload,
} from "../adapters/EditorAdapter"

export interface ToolbarButtonItem {
  id: string
  label: string
  title: string
  command: EditorAdapterCommandName
  payload?: EditorAdapterCommandPayload
}

export const topToolbarItems: ToolbarButtonItem[] = [
  { id: "bold", label: "B", title: "Bold", command: "bold" },
  { id: "italic", label: "I", title: "Italic", command: "italic" },
  { id: "underline", label: "U", title: "Underline", command: "underline" },
  { id: "strike", label: "S", title: "Strike", command: "strike" },
  { id: "code", label: "</>", title: "Code", command: "code" },
  { id: "heading-1", label: "H1", title: "Heading 1", command: "heading", payload: { level: 1 } },
  { id: "heading-2", label: "H2", title: "Heading 2", command: "heading", payload: { level: 2 } },
  { id: "heading-3", label: "H3", title: "Heading 3", command: "heading", payload: { level: 3 } },
  { id: "blockquote", label: "”", title: "Blockquote", command: "blockquote" },
  { id: "bullet-list", label: "•", title: "Bullet list", command: "bulletList" },
  { id: "ordered-list", label: "1.", title: "Ordered list", command: "orderedList" },
]
