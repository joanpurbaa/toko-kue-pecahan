// Build pratinjau satu halaman untuk artifact Claude: rute memakai #nama, aset memakai path relatif.
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

const root = path.resolve(__dirname, '..')

const relativeAssets = (): Plugin => ({
  name: 'aset-relatif',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/src/') || !/\.(tsx?|css)$/.test(id)) return null
    return code.replace(/(["'`(])\/aset\//g, '$1./aset/')
  },
})

export default defineConfig({
  root: __dirname,
  base: './',
  publicDir: path.join(root, 'public'),
  plugins: [relativeAssets(), react()],
  resolve: {
    alias: [
      { find: 'next/link', replacement: path.join(__dirname, 'shims/link.tsx') },
      { find: 'next/navigation', replacement: path.join(__dirname, 'shims/navigation.ts') },
      { find: '@', replacement: path.join(root, 'src') },
    ],
  },
  css: { postcss: path.join(root) },
  build: { outDir: path.join(root, 'out-preview'), emptyOutDir: true, assetsDir: 'bundle' },
})
