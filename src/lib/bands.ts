/** The resistor colour code, digit 0 to 9. */
export const COLOURS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'] as const
export type Colour = (typeof COLOURS)[number]

/** 220 → red, red, black. */
export const toBands = (part: number): Colour[] => String(part).padStart(3, '0').split('').map((digit) => COLOURS[Number(digit)]!)

/** Reads bands back into a part number, or undefined when a word is not a band colour. */
export function fromBands(words: string[]): number | undefined {
  const digits = words.map((word) => (COLOURS as readonly string[]).indexOf(word === 'gray' ? 'grey' : word === 'purple' ? 'violet' : word))
  return digits.length === 3 && digits.every((d) => d >= 0) ? Number(digits.join('')) : undefined
}
