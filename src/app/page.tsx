import Link from 'next/link'
import { LEVELS, LEVEL_IDS } from '@/content/levels'
import { TAGS } from '@/engine/types'
import { t } from '@/content/copy'
import { Awning, Customer, Kuki } from '@/components/pixel'
import { LandingDemo } from '@/components/landing-demo'

const STEPS = [
  { name: 'Belajar dulu', text: 'Empat kartu bergambar, dari kue sungguhan ke gambar lalu ke angka.' },
  { name: 'Latihan', text: 'Delapan soal dengan petunjuk tiga tingkat. Salah tidak mengurangi apa pun.' },
  { name: 'Belajar lagi', text: 'Kartu tambahan muncul sesuai kesalahan yang sering terjadi.' },
  { name: 'Ujian', text: 'Sepuluh soal tanpa petunjuk, termasuk soal dari level sebelumnya.' },
  { name: 'Hasil', text: 'Nilai 0 sampai 100, bintang, dan daftar soal yang perlu dilihat lagi.' },
]

const ROOF = ['bg-tomat', 'bg-jeruk', 'bg-pandan', 'bg-permen', 'bg-anggur']

const Landing = () => (
  <div className="min-h-dvh">
    <Awning />
    <header className="mx-auto flex max-w-[1080px] items-center gap-3 px-[calc(var(--u)*4)] pt-[calc(var(--u)*5)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/aset/logo.png" alt="" width={32} height={32} className="pixelated h-[calc(var(--u)*10)] w-[calc(var(--u)*10)]" />
      <span className="font-display flex-1 text-xs leading-relaxed sm:text-sm">Toko Kue Pecahan</span>
      <a href="#untuk-guru" className="hidden text-lg underline sm:inline">
        Untuk guru
      </a>
      <Link href="/main/" className="px-btn px-btn--primary min-h-[48px] px-4 text-lg">
        Mulai main
      </Link>
    </header>

    <main>
      <section className="mx-auto grid max-w-[1080px] items-center gap-[calc(var(--u)*8)] px-[calc(var(--u)*4)] py-[calc(var(--u)*10)] lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-[calc(var(--u)*5)]">
          <h1 className="font-display text-[clamp(1.6rem,6.4vw,3rem)] leading-[1.35]">
            Toko Kue
            <br />
            Pecahan
          </h1>
          <p className="font-display text-sm leading-relaxed text-tomat-tua sm:text-base">Potong yang adil, hitung yang pas.</p>
          <p className="max-w-[46ch] text-xl leading-relaxed">
            Media belajar pecahan untuk kelas 4 SD dan MI. Anak menjaga toko kue bersama Kuki: memotong martabak, membandingkan jatah pelanggan, dan
            menemukan kue kembar yang nilainya sama.
          </p>
          <div className="flex flex-wrap gap-[calc(var(--u)*3)]">
            <Link href="/main/" className="px-btn px-btn--primary">
              Mulai main
            </Link>
            <a href="#alur" className="px-btn px-btn--plain">
              Lihat alur belajarnya
            </a>
          </div>
        </div>
        <LandingDemo />
      </section>

      <section id="alur" className="tiles border-y-[length:var(--u)] border-ink">
        <div className="mx-auto max-w-[1080px] px-[calc(var(--u)*4)] py-[calc(var(--u)*10)]">
          <h2 className="font-display mb-[calc(var(--u)*2)] text-base leading-relaxed sm:text-lg">Satu level, lima langkah</h2>
          <p className="mb-[calc(var(--u)*6)] max-w-[52ch] text-lg">
            Setiap level memakai urutan yang sama, seperti naik tingkat di gim. Anak tahu apa yang datang berikutnya.
          </p>
          <ol className="grid gap-[calc(var(--u)*3)] sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.name} className="flex gap-3 border-[length:var(--u)] border-ink bg-putih p-[calc(var(--u)*3)] lg:flex-col">
                <span className="font-display flex h-[calc(var(--u)*9)] w-[calc(var(--u)*9)] shrink-0 items-center justify-center bg-ink text-sm text-mentega" aria-hidden>
                  {i + 1}
                </span>
                <span>
                  <strong className="block text-lg">{s.name}</strong>
                  <span className="leading-snug">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1080px] px-[calc(var(--u)*4)] py-[calc(var(--u)*10)]">
        <div className="grid gap-[calc(var(--u)*8)] lg:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col gap-[calc(var(--u)*4)]">
            <h2 className="font-display text-base leading-relaxed sm:text-lg">Lima toko, satu jalur</h2>
            <p className="text-lg">
              Isinya mengikuti capaian pembelajaran pecahan Fase B Kurikulum Merdeka. Level berikutnya terbuka setelah nilai ujian mencapai 70.
            </p>
            <div className="flex items-end gap-2">
              <Kuki mood="semangat" px={3} />
              <Customer avatar={0} px={2} name="Bu Sari" />
              <Customer avatar={7} px={2} name="Pak Rahmat" />
              <Customer avatar={4} px={2} name="Nina" />
            </div>
            <p className="text-ink-soft">Sepuluh pelanggan bergantian datang membawa pesanan di soal cerita.</p>
          </div>
          <ol className="flex flex-col gap-[calc(var(--u)*3)]">
            {LEVEL_IDS.map((l, i) => (
              <li key={l} className="flex border-[length:var(--u)] border-ink bg-putih">
                <span aria-hidden className={`w-[calc(var(--u)*4)] shrink-0 border-r-[length:var(--u)] border-ink ${ROOF[i]}`} />
                <span className="flex flex-col p-[calc(var(--u)*3)]">
                  <strong className="text-lg">{LEVELS[l].title}</strong>
                  <span className="leading-snug">{LEVELS[l].goal}</span>
                </span>
              </li>
            ))}
            <li className="flex border-[length:var(--u)] border-ink bg-mentega">
              <span className="flex flex-col p-[calc(var(--u)*3)]">
                <strong className="text-lg">{t('peta.ujian_akhir')}</strong>
                <span className="leading-snug">Ujian akhir berisi 15 pesanan pelanggan dari semua level, dengan lencana sebagai hadiah.</span>
              </span>
            </li>
          </ol>
        </div>
      </section>

      <section id="untuk-guru" className="border-t-[length:var(--u)] border-ink bg-putih">
        <div className="mx-auto grid max-w-[1080px] gap-[calc(var(--u)*8)] px-[calc(var(--u)*4)] py-[calc(var(--u)*10)] lg:grid-cols-2">
          <div className="flex flex-col gap-[calc(var(--u)*4)]">
            <h2 className="font-display text-base leading-relaxed sm:text-lg">Untuk guru</h2>
            <p className="text-lg">
              Setiap jawaban salah dicatat beserta jenis kekeliruannya. Mode Guru menampilkan nilai tiap level dan kekeliruan yang paling sering
              muncul pada setiap anak, lalu bisa disimpan sebagai berkas CSV.
            </p>
            <p className="text-lg">
              Tidak perlu akun. Kemajuan tersimpan di perangkat yang dipakai, dan tidak ada data anak yang dikirim ke mana pun.
            </p>
            <div className="flex flex-wrap gap-[calc(var(--u)*3)]">
              <Link href="/guru/" className="px-btn px-btn--secondary">
                Buka Mode Guru
              </Link>
              <Link href="/tentang/" className="px-btn px-btn--plain">
                Tentang media ini
              </Link>
            </div>
          </div>
          <div>
            <h3 className="mb-[calc(var(--u)*3)] text-lg font-bold">{TAGS.length - 1} kekeliruan yang dikenali</h3>
            <ul className="flex flex-wrap gap-2">
              {TAGS.filter((tag) => tag !== 'acak').map((tag) => (
                <li key={tag} className="border-2 border-ink bg-krem px-2 py-1 text-base leading-snug">
                  {t(`guru.tag.${tag}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>

    <footer className="border-t-[length:var(--u)] border-ink bg-ink text-krem">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-3 px-[calc(var(--u)*4)] py-[calc(var(--u)*8)] text-base">
        <p className="font-display text-xs leading-relaxed text-mentega">Toko Kue Pecahan</p>
        <p>Matematika kelas 4 SD/MI, materi pecahan. Dibuat oleh Joan untuk lomba media pembelajaran jenjang SD/MI.</p>
        <p className="text-krem-gelap">{t('tentang.ai')}</p>
      </div>
    </footer>
  </div>
)

export default Landing
