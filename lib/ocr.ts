import Tesseract from 'tesseract.js'
import { preprocessImage } from './preprocess'
import { getStockList } from './stock-list'
import { matchStocks } from './stock-matcher'

export type ScannedStock = { name: string; code?: string }

// Tokens containing any of these substrings are filtered out before stock matching.
const UI_BLOCKLIST = [
  '買進', '賣出', '加入', '移除', '刪除', '確認', '取消', '搜尋', '查詢', '篩選',
  '自選', '股票', '代碼', '名稱', '漲跌', '漲停', '跌停', '漲幅', '跌幅', '幅度',
  '成交', '收盤', '開盤', '最高', '最低', '昨收', '今開', '均價', '商品',
  '市值', '本益比', '殖利率', '指數', '大盤', '個股', '類股', '加權', '設定',
  '更多', '詳情', '返回', '首頁', '帳戶', '資產', '損益', '持倉',
  '報價', '交易', '功能', '群組', '專區',
]

function isBlocked(name: string): boolean {
  return UI_BLOCKLIST.some((term) => name.includes(term))
}

const CJK_TOKEN = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]{2,8}/g

export async function scanImage(
  imageFile: File,
  onProgress?: (progress: number) => void
): Promise<ScannedStock[]> {
  // Fetch stock list in parallel with image preprocessing + OCR.
  // By the time OCR finishes (10-30s), the list is already loaded from
  // localStorage cache or the network fetch (<1s) has long since completed.
  const stockListPromise = getStockList()

  const processedBlob = await preprocessImage(imageFile)

  const result = await Tesseract.recognize(processedBlob, 'chi_tra+eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(m.progress * 100))
      }
    },
    tessedit_pageseg_mode: '6',
  } as Parameters<typeof Tesseract.recognize>[2])

  const text = result.data.text

  // Tesseract inserts spaces between CJK chars at lower confidence.
  // "台 達 電" → "台達電"
  const CJK_CHAR = '[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]'
  const normalized = text.replace(
    new RegExp(`(${CJK_CHAR}) (?=${CJK_CHAR})`, 'g'),
    '$1'
  )

  // Extract unique non-blocked CJK tokens
  const seen = new Set<string>()
  const ocrTokens: string[] = []

  for (const match of normalized.matchAll(CJK_TOKEN)) {
    const name = match[0]
    if (!seen.has(name) && !isBlocked(name)) {
      seen.add(name)
      ocrTokens.push(name)
    }
  }

  // Match OCR tokens against official Taiwan stock list
  const stockList = await stockListPromise
  console.log('[OCR] stockList length:', stockList.length)
  console.log('[OCR] ocrTokens:', ocrTokens)
  if (stockList.length === 0) {
    // Fallback: offline with no cache — return raw tokens without codes
    return ocrTokens.map((name) => ({ name }))
  }

  const matched = matchStocks(ocrTokens, stockList)
  console.log('[OCR] matchStocks result:', matched)
  return matched
}
