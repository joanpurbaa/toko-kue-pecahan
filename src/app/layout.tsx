import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const press = localFont({
  src: '../fonts/PressStart2P.woff2',
  variable: '--font-press',
  display: 'swap',
  weight: '400',
})

const pixelify = localFont({
  src: [
    { path: '../fonts/PixelifySans-400.woff2', weight: '400' },
    { path: '../fonts/PixelifySans-600.woff2', weight: '600' },
    { path: '../fonts/PixelifySans-700.woff2', weight: '700' },
  ],
  variable: '--font-pixelify',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: 'Toko Kue Pecahan', template: '%s · Toko Kue Pecahan' },
  description:
    'Media belajar pecahan untuk kelas 4 SD/MI. Anak menjaga toko kue bersama Kuki: memotong martabak, membandingkan jatah, dan melayani pesanan.',
  applicationName: 'Toko Kue Pecahan',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'Toko Kue Pecahan',
    description: 'Potong yang adil, hitung yang pas. Belajar pecahan kelas 4 sambil menjaga toko kue.',
    images: ['/aset/og.png'],
    locale: 'id_ID',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ff5d3a',
}

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="id" className={`${press.variable} ${pixelify.variable}`}>
    <body>{children}</body>
  </html>
)

export default RootLayout
