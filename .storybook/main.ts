import type { StorybookConfig } from '@storybook/react-vite'

// Hand-written on purpose: never `storybook init|add|upgrade` (context/sources/auditoria-deps-fase-1.md).
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
    // enableCrashReports stays undeclared: setting it to false turns forced error reports back on.
  },
  typescript: { reactDocgen: 'react-docgen' },
}

export default config
