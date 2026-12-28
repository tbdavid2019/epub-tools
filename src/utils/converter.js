import * as OpenCC from 'opencc-js'

// OpenCC 上游 TWPhrases 含有「的士 -> 計程車」，在無斷詞的左至右最長比對下，
// 會把高頻助詞「的」搭配「士...」誤轉（例如「的士兵 -> 計程車兵」、「摩托车的士 -> 摩托車計程車」）。
// 排除此歧義詞條，同時保留無歧義的「出租车 / 出租車 -> 計程車」。
const TWP_UNSAFE_PHRASE_SOURCES = new Set(['的士'])

let twpConverter = null
let twConverter = null

function filterUnsafeTwpDict(dict) {
  if (typeof dict === 'string') {
    return dict
      .split('|')
      .filter((entry) => {
        const sep = entry.indexOf(' ')
        const source = sep === -1 ? entry : entry.slice(0, sep)
        return !TWP_UNSAFE_PHRASE_SOURCES.has(source)
      })
      .join('|')
  }
  return dict
}

function getConverter(mode = 'twp') {
  if (mode === 'tw') {
    if (!twConverter) {
      twConverter = OpenCC.Converter({ from: 'cn', to: 'tw' })
    }
    return twConverter
  }
  if (!twpConverter) {
    const safeTwp = OpenCC.Locale.to.twp.map(filterUnsafeTwpDict)
    twpConverter = OpenCC.ConverterFactory(OpenCC.Locale.from.cn, safeTwp)
  }
  return twpConverter
}

export async function convertToTraditional(text, mode = 'twp') {
  if (!text) return ''
  const conv = getConverter(mode)
  return conv(text)
}
