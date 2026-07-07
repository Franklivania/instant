import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './index'
import { structure } from './structure'

export default defineConfig({
  name: 'default',
  title: 'Portfolio',

  projectId: 'YOUR_PROJECT_ID',
  dataset: 'production',

  plugins: [structureTool({ structure })],

  schema: {
    types: schemaTypes,
  },
})
