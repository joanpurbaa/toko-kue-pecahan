// Membaca docs/copy.md dan menulis src/content/copy.generated.ts.
import { readFileSync, writeFileSync } from 'node:fs'
const md = readFileSync(new URL('../docs/copy.md', import.meta.url), 'utf8')
const entries = {}
for (const line of md.split('\n')) {
  const m = line.match(/^\| `([A-Za-z0-9_.]+)` \| (.*) \|\s*$/)
  if (m) entries[m[1]] = m[2].trim()
}
const body = Object.entries(entries).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')
writeFileSync(new URL('../src/content/copy.generated.ts', import.meta.url),
  `// Dibuat otomatis dari docs/copy.md dengan \`node scripts/copy-to-ts.mjs\`. Jangan disunting langsung.\nexport const COPY = {\n${body}\n} as const\n\nexport type CopyKey = keyof typeof COPY\n`)
console.log(Object.keys(entries).length, 'kunci')
