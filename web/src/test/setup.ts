import { configure } from "@testing-library/react"
import "@testing-library/jest-dom/vitest"

import { loadMessages } from "@/i18n/load-messages"

// Components render synchronously in tests, as the entry preloads in production.
await Promise.all([loadMessages("en"), loadMessages("zh-CN")])

class TestResizeObserver implements ResizeObserver {
  disconnect() {}
  observe() {}
  unobserve() {}
}

globalThis.ResizeObserver ??= TestResizeObserver

// Lazy route imports may compete with Go gates on shared CI hosts.
configure({ asyncUtilTimeout: 5000 })
