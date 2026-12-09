import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Theme = 'system' | 'light' | 'dark'

type UiState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

// The pre-paint script in index.html reads this key and format; uiStore.test.ts keeps them in step.
export const useUiStore = create<UiState>()(
  persist((set) => ({ theme: 'system', setTheme: (theme) => set({ theme }) }), {
    name: 'stowage-ui',
    storage: createJSONStorage(() => localStorage),
  }),
)

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement) {
  if (theme === 'system') delete root.dataset.theme
  else root.dataset.theme = theme
}

useUiStore.subscribe(({ theme }) => applyTheme(theme))
