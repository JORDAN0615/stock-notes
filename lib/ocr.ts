import Tesseract from 'tesseract.js'
import { preprocessImage } from './preprocess'

export type ScannedStock = { name: string; code?: string }

const UI_BLOCKLIST = new Set([
  '買進', '賣出', '加入', '移除', '刪除', '確認', '取消', '搜尋', '查詢', '篩選',
  '自選', '自選股', '股票', '代碼', '名稱', '漲跌', '漲停', '跌停', '漲幅', '跌幅',
  '成交', '成交量', '成交額', '收盤', '開盤', '最高', '最低', '昨收', '今開', '均價',
  '市值', '本益比', '殖利率', '指數', '大盤', '個股', '類股', '加權', '設定',
  '更多', '詳情', '返回', '首頁', '帳戶', '資產', '損益', '持倉',
])

const CJK_TOKEN = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]{2,8}/g

export async function scanImage(
  imageFile: File,
  onProgress?: (progress: number) => void
): Promise<ScannedStock[]> {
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
  const seen = new Set<string>()
  const stocks: ScannedStock[] = []

  for (const match of text.matchAll(CJK_TOKEN)) {
    const name = match[0]
    if (!seen.has(name) && !UI_BLOCKLIST.has(name)) {
      seen.add(name)
      stocks.push({ name })
    }
  }

  return stocks
}
