import type { Metadata } from 'next'
import Link from 'next/link'
import { t } from '@/content/copy'
import { LEVELS, LEVEL_IDS } from '@/content/levels'
import { Awning } from '@/components/pixel'

export const metadata: Metadata = { title: 'Tentang' }

const Page = () => (
  <div className="min-h-dvh">
    <Awning />
    <main className="mx-auto flex max-w-[640px] flex-col gap-[calc(var(--u)*5)] px-[calc(var(--u)*4)] py-[calc(var(--u)*6)]">
      <Link href="/main/" className="underline">
        {t('ui.kembali')}
      </Link>
      <h1 className="font-display text-lg leading-relaxed">{t('tentang.judul')}</h1>
      <p>{t('tentang.tujuan')}</p>
      <p>{t('tentang.cara')}</p>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-sm leading-relaxed">Tujuan pembelajaran per level</h2>
        <ol className="flex list-decimal flex-col gap-1 pl-6">
          {LEVEL_IDS.map((l) => (
            <li key={l}>
              <strong>{LEVELS[l].short}.</strong> {LEVELS[l].goal}
            </li>
          ))}
        </ol>
      </section>
      <p>{t('tentang.data')}</p>
      <p className="border-l-[length:var(--u)] border-langit-tua bg-putih px-3 py-2">{t('tentang.ai')}</p>
      <p>{t('tentang.kredit')}</p>
      <p>
        {t('tentang.font')}{' '}
        <a className="underline" href="/fonts/LICENSE-PressStart2P.txt">
          Lisensi Press Start 2P
        </a>
        ,{' '}
        <a className="underline" href="/fonts/LICENSE-PixelifySans.txt">
          Lisensi Pixelify Sans
        </a>
        .
      </p>
      <p className="text-ink-soft">{t('tentang.versi', { n: '1.0' })}</p>
    </main>
  </div>
)
export default Page
