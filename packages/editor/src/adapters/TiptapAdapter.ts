import { type Content, Editor as TiptapEditor } from "@tiptap/core"
import { createPresetExtensions } from "../presets"
import type { EditorContent, EditorOutputFormat } from "../types/public"
import type {
  EditorAdapter,
  EditorAdapterCommandName,
  EditorAdapterCommandPayload,
  EditorAdapterEventHandler,
  EditorAdapterEventName,
  EditorAdapterEventPayloads,
  EditorAdapterMountOptions,
  EditorAdapterState,
  EditorAdapterUpdateOptions,
} from "./EditorAdapter"

type AdapterHandlers = {
  [TEvent in EditorAdapterEventName]: Set<EditorAdapterEventHandler<TEvent>>
}

export class TiptapAdapter implements EditorAdapter {
  private editor: TiptapEditor | null = null

  private readonly handlers: AdapterHandlers = {
    change: new Set(),
    focus: new Set(),
    blur: new Set(),
    ready: new Set(),
    destroy: new Set(),
  }

  mount(options: EditorAdapterMountOptions): void {
    this.destroy()

    this.editor = new TiptapEditor({
      element: options.element,
      extensions: createPresetExtensions({
        preset: options.preset,
        placeholder: options.placeholder,
      }),
      content: this.toTiptapContent(options.content),
      editable: options.editable,
      autofocus: options.autofocus,
      editorProps: {
        attributes: {
          "data-placeholder": options.placeholder,
        },
      },
      onCreate: () => {
        this.emit("ready", this)
      },
      onUpdate: ({ editor }) => {
        this.emit("change", this.toChangePayload(editor, options.format))
      },
      onFocus: ({ event }) => {
        this.emit("focus", event)
      },
      onBlur: ({ event }) => {
        this.emit("blur", event)
      },
    })
  }

  updateOptions(options: EditorAdapterUpdateOptions): void {
    const editor = this.requireEditor()

    if (typeof options.editable === "boolean") {
      editor.setEditable(options.editable)
    }

    if (typeof options.placeholder === "string") {
      editor.setOptions({
        editorProps: {
          attributes: {
            "data-placeholder": options.placeholder,
          },
        },
      })
    }
  }

  getState(): EditorAdapterState {
    const editor = this.requireEditor()

    return {
      isEmpty: editor.isEmpty,
      isFocused: editor.isFocused,
      isEditable: editor.isEditable,
      canUndo: this.canRunCommand("undo"),
      canRedo: this.canRunCommand("redo"),
      charCount: this.getText().length,
      wordCount: this.getWordCount(),
      activeCommands: this.getActiveCommands(),
    }
  }

  getContent(format: EditorOutputFormat = "html"): EditorContent {
    const editor = this.requireEditor()

    if (format === "json") {
      return {
        version: 1,
        content: editor.getJSON() as Record<string, unknown>,
      }
    }

    if (format === "markdown") {
      return this.getText()
    }

    return editor.getHTML()
  }

  setContent(content: EditorContent, format?: EditorOutputFormat): void {
    const normalizedContent =
      format === "json" && typeof content !== "string" ? content.content : content
    this.requireEditor().commands.setContent(this.toTiptapContent(normalizedContent), {
      emitUpdate: false,
    })
  }

  focus(position?: "start" | "end" | number): void {
    this.requireEditor().commands.focus(position)
  }

  blur(): void {
    this.requireEditor().commands.blur()
  }

  clear(): void {
    this.requireEditor().commands.clearContent()
  }

  runCommand(command: EditorAdapterCommandName, payload?: EditorAdapterCommandPayload): void {
    this.executeCommand(command, payload, false)
  }

  canRunCommand(command: EditorAdapterCommandName, payload?: EditorAdapterCommandPayload): boolean {
    return this.executeCommand(command, payload, true)
  }

  isCommandActive(
    command: EditorAdapterCommandName,
    payload?: EditorAdapterCommandPayload,
  ): boolean {
    const editor = this.requireEditor()

    if (command === "heading") {
      return editor.isActive("heading", { level: payload?.level ?? 1 })
    }

    if (command === "textAlign") {
      return editor.isActive({ textAlign: payload?.align ?? "left" })
    }

    const markOrNodeName = this.toTiptapActiveName(command)
    return markOrNodeName ? editor.isActive(markOrNodeName) : false
  }

  undo(): void {
    this.runCommand("undo")
  }

  redo(): void {
    this.runCommand("redo")
  }

  destroy(): void {
    if (!this.editor) {
      return
    }

    this.editor.destroy()
    this.editor = null
    this.emit("destroy", undefined)
  }

  on<TEvent extends EditorAdapterEventName>(
    eventName: TEvent,
    handler: EditorAdapterEventHandler<TEvent>,
  ): () => void {
    this.handlers[eventName].add(handler)

    return () => {
      this.handlers[eventName].delete(handler)
    }
  }

  private emit<TEvent extends EditorAdapterEventName>(
    eventName: TEvent,
    payload: EditorAdapterEventPayloads[TEvent],
  ): void {
    for (const handler of this.handlers[eventName]) {
      handler(payload)
    }
  }

  private executeCommand(
    command: EditorAdapterCommandName,
    payload: EditorAdapterCommandPayload | undefined,
    dryRun: boolean,
  ): boolean {
    const editor = this.requireEditor()
    const chain = dryRun ? editor.can().chain().focus() : editor.chain().focus()

    switch (command) {
      case "bold":
        return chain.toggleBold().run()
      case "italic":
        return chain.toggleItalic().run()
      case "strike":
        return chain.toggleStrike().run()
      case "code":
        return chain.toggleCode().run()
      case "heading":
        return chain.toggleHeading({ level: payload?.level ?? 1 }).run()
      case "blockquote":
        return chain.toggleBlockquote().run()
      case "bulletList":
        return chain.toggleBulletList().run()
      case "orderedList":
        return chain.toggleOrderedList().run()
      case "undo":
        return chain.undo().run()
      case "redo":
        return chain.redo().run()
      case "clearFormatting":
        return chain.unsetAllMarks().clearNodes().run()
      case "underline":
        return chain.toggleUnderline().run()
      case "link":
        return payload?.href ? chain.setLink({ href: payload.href }).run() : false
      case "image":
        return payload?.src ? chain.setImage({ src: payload.src, alt: payload.alt }).run() : false
      case "table":
        return chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
      case "textAlign":
        return chain.setTextAlign(payload?.align ?? "left").run()
    }
  }

  private getActiveCommands(): EditorAdapterState["activeCommands"] {
    return {
      bold: this.isCommandActive("bold"),
      italic: this.isCommandActive("italic"),
      strike: this.isCommandActive("strike"),
      code: this.isCommandActive("code"),
      heading: this.isCommandActive("heading"),
      blockquote: this.isCommandActive("blockquote"),
      bulletList: this.isCommandActive("bulletList"),
      orderedList: this.isCommandActive("orderedList"),
    }
  }

  private toTiptapActiveName(command: EditorAdapterCommandName): string | null {
    switch (command) {
      case "bold":
      case "italic":
      case "strike":
      case "code":
      case "underline":
      case "blockquote":
        return command
      case "bulletList":
        return "bulletList"
      case "orderedList":
        return "orderedList"
      case "heading":
      case "link":
      case "image":
      case "table":
      case "undo":
      case "redo":
      case "textAlign":
      case "clearFormatting":
        return null
    }
  }

  private toTiptapContent(content: EditorContent | Record<string, unknown>): Content {
    return content as Content
  }

  private toChangePayload(
    editor: TiptapEditor,
    format: EditorOutputFormat,
  ): EditorAdapterEventPayloads["change"] {
    return {
      content: this.getContent(format),
      format,
      isEmpty: editor.isEmpty,
      charCount: this.getText().length,
      wordCount: this.getWordCount(),
    }
  }

  private getText(): string {
    return this.requireEditor().getText()
  }

  private getWordCount(): number {
    const text = this.getText().trim()
    return text.length === 0 ? 0 : text.split(/\s+/).length
  }

  private requireEditor(): TiptapEditor {
    if (!this.editor) {
      throw new Error("TiptapAdapter must be mounted before use.")
    }

    return this.editor
  }
}
