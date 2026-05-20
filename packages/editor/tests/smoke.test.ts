import { describe, expect, it } from "vitest"
import { Editor } from "../src/index"

describe("public entry", () => {
  it("exports the Editor component", () => {
    expect(Editor).toBeDefined()
  })
})
