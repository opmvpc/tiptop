import { describe, expect, it } from "vitest"
import { createCmsPresetExtensions } from "../../src/presets/cms"

describe("cms preset", () => {
  it("registers the expected Tiptap extensions", () => {
    const extensions = createCmsPresetExtensions({
      placeholder: "Write something",
      maxLength: 500,
    })
    const names = extensions.map((extension) => extension.name)

    expect(names).toEqual(
      expect.arrayContaining([
        "starterKit",
        "link",
        "image",
        "table",
        "tableRow",
        "tableHeader",
        "tableCell",
        "underline",
        "textAlign",
        "codeBlock",
        "placeholder",
        "characterCount",
      ]),
    )
  })
})
