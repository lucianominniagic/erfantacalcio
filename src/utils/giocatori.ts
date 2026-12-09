/**
 * Utility per la presentazione dei giocatori reali.
 *
 * Nessuna dipendenza da DB, tRPC o sessione.
 * Usate sia lato server (caricamento voti, API) sia lato client (componenti UI).
 */

export function normalizeNomeGiocatore(nome: string): string {
  return nome
    .toUpperCase()
    .trim()
    .replace('À', "A'")
    .replace('Á', "A'")
    .replace('È', "E'")
    .replace('É', "E'")
    .replace('Ì', "I'")
    .replace('Í', "I'")
    .replace('Ò', "O'")
    .replace('Ó', "O'")
    .replace('Ú', "O'")
    .replace('Ù', "O'")
}

export function getShortName(s: string, maxLength?: number) {
  if (!s || s.trim().length === 0) {
    return s
  }

  let longestWord = ''
  const words = s.split(' ')

  words.forEach((word) => {
    if (word.length > 2 && !word.includes('.')) {
      if (word.length > longestWord.length) {
        longestWord = word
      }
    }
  })

  return maxLength
    ? longestWord.length > maxLength
      ? longestWord.substring(0, maxLength)
      : longestWord
    : longestWord
}
