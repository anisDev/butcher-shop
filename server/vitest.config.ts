import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globalSetup: './test/global-setup.ts',
    // Tous les tests partagent la même base : un seul fichier à la fois.
    fileParallelism: false,
  },
})
