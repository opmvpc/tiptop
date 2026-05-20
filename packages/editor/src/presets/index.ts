import type { Extensions } from "@tiptap/core"
import type { EditorPreset } from "../types/public"
import { type CmsPresetOptions, createCmsPresetExtensions } from "./cms"

export interface PresetExtensionOptions extends CmsPresetOptions {
  preset: EditorPreset
}

export function createPresetExtensions(options: PresetExtensionOptions): Extensions {
  switch (options.preset) {
    case "cms":
    case "dashboard":
    case "comment":
      return createCmsPresetExtensions(options)
  }
}
