import { toHash } from './routes'

const go = (href: string, replace: boolean) => {
  const hash = toHash(href)
  if (replace) window.location.replace(hash)
  else window.location.hash = hash
}

const router = { push: (h: string) => go(h, false), replace: (h: string) => go(h, true), back: () => history.back() }
export const useRouter = () => router
export const notFound = (): never => {
  throw new Error('Halaman tidak ditemukan')
}
