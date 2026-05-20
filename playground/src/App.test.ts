import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import App from "./App.vue"

describe("playground", () => {
  it("renders", () => {
    const wrapper = mount(App)
    expect(wrapper.text()).toContain("Tiptop Playground")
  })
})
