import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { describe, expect, expectTypeOf, it } from "vitest"
import type {
  EditorAPI,
  EditorChangePayload,
  EditorEmitPayloads,
  EditorJSON,
  EditorProps,
  UploadCallback,
  ValidateCallback,
} from "../../src/types/public"

describe("public types", () => {
  it("keeps EditorJSON opaque and versioned", () => {
    expectTypeOf<EditorJSON>().toEqualTypeOf<{
      version: 1
      content: Record<string, unknown>
    }>()
  })

  it("describes component props and emitted payloads", () => {
    expectTypeOf<EditorProps["preset"]>().toEqualTypeOf<
      "dashboard" | "cms" | "comment" | undefined
    >()
    expectTypeOf<EditorProps["layout"]>().toEqualTypeOf<
      "top" | "bottom" | "floating" | "bubble" | "none" | undefined
    >()
    expectTypeOf<EditorEmitPayloads["change"]>().toEqualTypeOf<EditorChangePayload>()
  })

  it("exposes callback contracts for integration hooks", () => {
    expectTypeOf<EditorEmitPayloads["image-upload"]>().toEqualTypeOf<
      [file: File, callback: UploadCallback]
    >()
    expectTypeOf<EditorEmitPayloads["link-validate"]>().toEqualTypeOf<
      [url: string, callback: ValidateCallback]
    >()
  })

  it("does not expose a raw editor escape hatch", () => {
    expectTypeOf<EditorAPI>().not.toHaveProperty("getTiptapEditor")
    expectTypeOf<EditorAPI>().not.toHaveProperty("editor")
  })

  it("does not import Tiptap from the public type boundary", async () => {
    const publicTypesSource = await readFile(
      join(process.cwd(), "src", "types", "public.ts"),
      "utf8",
    )

    expect(publicTypesSource).not.toContain("@tiptap/")
  })
})
