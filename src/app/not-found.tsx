import Link from 'next/link'
import { t } from '@/content/copy'
import { Awning } from '@/components/pixel'

const NotFound = () => (
  <div className="min-h-dvh">
    <Awning />
    <main className="mx-auto flex max-w-[480px] flex-col items-start gap-6 px-6 py-12">
      <h1 className="font-display text-lg leading-relaxed">404</h1>
      <p className="text-xl">{t('sys.tidak_ditemukan')}</p>
      <Link href="/main/" className="px-btn px-btn--primary">
        Ke toko
      </Link>
    </main>
  </div>
)
export default NotFound
