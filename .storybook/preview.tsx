import type { Preview } from '@storybook/nextjs-vite'
import '../src/app/globals.css'

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: { options: { surface: { name: 'Surface', value: '#f5f5f7' } } },
    nextjs: { appDirectory: true },
  },
  initialGlobals: { backgrounds: { value: 'surface' } },
}

export default preview
