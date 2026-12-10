import type { Preview } from '@storybook/react-vite'
import '@/ui/base.css'
import { applyTheme, type Theme } from '@/app/uiStore'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, { globals }) => {
      // Same attribute the app writes, so stories render exactly like the app in each theme.
      applyTheme(globals.theme as Theme)
      return <Story />
    },
  ],
  parameters: { layout: 'padded' },
}

export default preview
