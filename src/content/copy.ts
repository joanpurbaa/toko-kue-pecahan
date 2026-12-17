import { COPY, type CopyKey } from './copy.generated'

export type Slots = Record<string, string | number>

const fill = (text: string, slots: Slots = {}): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = slots[name]
    return value === undefined ? match : String(value)
  })

/** Teks dari copy.md dengan slot terisi. */
export const t = (key: CopyKey, slots?: Slots): string => fill(COPY[key], slots)

/** Untuk kunci yang dirakit saat runtime, misalnya `fb.${tag}.a`. */
export const tDynamic = (key: string, slots?: Slots, fallback = ''): string => {
  const text = (COPY as Record<string, string>)[key]
  return text === undefined ? fallback : fill(text, slots)
}

export const hasCopy = (key: string): boolean => key in COPY

export type { CopyKey }
