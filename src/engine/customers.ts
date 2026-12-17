import type { Rng } from './rng'
import type { Customer, Shape } from './types'

/** Urutan sama dengan frame di public/aset/pelanggan.png. */
export const CUSTOMERS: readonly Customer[] = [
  { name: 'Bu Sari', avatar: 0 },
  { name: 'Pak Budi', avatar: 1 },
  { name: 'Kak Rani', avatar: 2 },
  { name: 'Dedi', avatar: 3 },
  { name: 'Nina', avatar: 4 },
  { name: 'Joko', avatar: 5 },
  { name: 'Bu Ani', avatar: 6 },
  { name: 'Pak Rahmat', avatar: 7 },
  { name: 'Tika', avatar: 8 },
  { name: 'Fajar', avatar: 9 },
]

export const pickCustomers = (rng: Rng, count: number): Customer[] => rng.shuffle(CUSTOMERS).slice(0, count)

export const CAKE_NAME: Record<Shape, string> = {
  lingkaran: 'martabak',
  persegi: 'kue lapis',
  batang: 'bolu gulung',
}
