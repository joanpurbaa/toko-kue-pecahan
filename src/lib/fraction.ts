export type Fraction = { readonly n: number; readonly d: number }

export const frac = (n: number, d: number): Fraction => ({ n, d })

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))

export const simplify = ({ n, d }: Fraction): Fraction => {
  const g = gcd(n, d) || 1
  return { n: n / g, d: d / g }
}

/** Negatif bila a < b, nol bila senilai, positif bila a > b. Perkalian silang, tanpa pembagian desimal. */
export const compare = (a: Fraction, b: Fraction): number => a.n * b.d - b.n * a.d

export const isEquivalent = (a: Fraction, b: Fraction): boolean => compare(a, b) === 0

export const isSame = (a: Fraction, b: Fraction): boolean => a.n === b.n && a.d === b.d

export const sortAsc = (list: readonly Fraction[]): Fraction[] => [...list].sort(compare)

export const key = ({ n, d }: Fraction): string => `${n}/${d}`

const ANGKA = [
  'nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas',
]

/** Bilangan bulat 0–100 ke kata bahasa Indonesia. */
export const spellNumber = (value: number): string => {
  if (value < 12) return ANGKA[value] ?? String(value)
  if (value < 20) return `${ANGKA[value - 10]} belas`
  if (value === 100) return 'seratus'
  if (value < 100) {
    const tens = Math.floor(value / 10)
    const ones = value % 10
    const head = `${ANGKA[tens]} puluh`
    return ones === 0 ? head : `${head} ${ANGKA[ones]}`
  }
  return String(value)
}

/** Bacaan pecahan sesuai keputusan: setengah, sepertiga, seperempat; selain itu "n per d". */
export const readFraction = ({ n, d }: Fraction): string => {
  if (n === 1 && d === 2) return 'setengah'
  if (n === 1 && d === 3) return 'sepertiga'
  if (n === 1 && d === 4) return 'seperempat'
  return `${spellNumber(n)} per ${spellNumber(d)}`
}

/** Nilai perseratus (bilangan bulat) dari pecahan berpenyebut 10 atau 100. */
export const toHundredths = ({ n, d }: Fraction): number => (d === 10 ? n * 10 : n * (100 / d))

/** 30 -> "0,3"; 25 -> "0,25"; 5 -> "0,05". Format Indonesia memakai koma. */
export const formatDecimal = (hundredths: number): string => {
  if (hundredths % 10 === 0) return `0,${hundredths / 10}`
  return `0,${String(hundredths).padStart(2, '0')}`
}

/** Distraktor desimal ditulis dari string mentah supaya bisa menyimpan bentuk salah seperti "0,03". */
export const formatPercent = (value: number): string => `${String(value).replace('.', ',')}%`
