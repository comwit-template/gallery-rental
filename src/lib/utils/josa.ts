/** 받침에 맞는 조사를 붙인다. josa('의자', '은', '는') → '의자는' */
export function josa(word: string, closed: string, open: string): string {
  const code = word.trim().charCodeAt(word.trim().length - 1) - 0xac00
  return `${word}${code >= 0 && code <= 11171 && code % 28 ? closed : open}`
}
