import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom ne sait pas défiler, et React Router remonte en haut de chaque nouvelle page.
window.scrollTo = () => {}

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
  vi.useRealTimers()
})
