/** Rute Next.js ke nama hash sederhana untuk pratinjau satu halaman. */
export const toHash = (href: string): string => {
  if (href.startsWith('#')) return href
  const path = href.replace(/\/+$/, '') || '/'
  const level = path.match(/^\/main\/level\/(\d)$/)
  if (level) return `#level-${level[1]}`
  const map: Record<string, string> = {
    '/': '#beranda',
    '/main': '#main',
    '/main/peta': '#peta',
    '/main/ujian-akhir': '#ujian-akhir',
    '/guru': '#guru',
    '/tentang': '#tentang',
  }
  if (map[path]) return map[path]
  if (path.startsWith('/')) return `.${path}`
  return href
}
