/**
 * Node.js OCR accuracy test
 * Dual-pass strategy:
 *   Pass 1: full image  → catches normal single-line stocks (incl. colored rows like 志聖)
 *   Pass 2: left column → catches multi-line ETF names (元大台灣50, 國泰費城半導體)
 * Results are merged.
 *
 * Usage: node scripts/test-ocr.mjs
 */

import Tesseract from 'tesseract.js'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { existsSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const IMAGE_PATH = join(__dirname, '../tests/fixtures/test-stock-list.png')

const UI_BLOCKLIST = new Set([
  '買進', '賣出', '加入', '移除', '刪除', '確認', '取消', '搜尋', '查詢', '篩選',
  '自選', '自選股', '股票', '代碼', '名稱', '漲跌', '漲停', '跌停', '漲幅', '跌幅',
  '成交', '成交量', '成交額', '收盤', '開盤', '最高', '最低', '昨收', '今開', '均價',
  '市值', '本益比', '殖利率', '指數', '大盤', '個股', '類股', '加權', '設定',
  '更多', '詳情', '返回', '首頁', '帳戶', '資產', '損益', '持倉',
])

const CJK_TOKEN = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]{2,8}/g

const EXPECTED = [
  { display: '元大台灣50',     match: '元大台灣' },
  { display: '光寶科',         match: '光寶科' },
  { display: '華通',           match: '華通' },
  { display: '中砂',           match: '中砂' },
  { display: '志聖',           match: '志聖' },
  { display: '帆宣',           match: '帆宣' },
  { display: '台光電',         match: '台光電' },
  { display: '台達電',         match: '台達電' },
  { display: '富邦台50',       match: '富邦台' },
  { display: '國泰費城半導體', match: '國泰' },        // OCR may confuse 費→賣, use prefix
  { display: '緯創',           match: '緯創' },
]

if (!existsSync(IMAGE_PATH)) {
  console.error(`Test image not found: ${IMAGE_PATH}`)
  process.exit(1)
}

const { width, height } = await sharp(IMAGE_PATH).metadata()

// ─── Helper: extract CJK tokens from OCR text ────────────────────────────────
function extractTokens(text) {
  // Remove spaces between adjacent CJK chars (Node.js Tesseract spacing artifact)
  const CJK_CHAR = '[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]'
  const normalized = text.replace(new RegExp(`(${CJK_CHAR}) (?=${CJK_CHAR})`, 'g'), '$1')
  const tokens = []
  for (const m of normalized.matchAll(CJK_TOKEN)) {
    if (!UI_BLOCKLIST.has(m[0])) tokens.push(m[0])
  }
  return tokens
}

// ─── Pass 1: raw full image (no preprocessing) ────────────────────────────────
// Raw image preserves colored row contrast better than greyscale preprocessing.
// Gets all single-line stocks including color-highlighted rows (e.g. 志聖 on red bg).
console.log('OCR Test — test-stock-list.png')
console.log('─'.repeat(40))
process.stdout.write('[Pass 1] Full image (raw)... ')

const r1 = await Tesseract.recognize(IMAGE_PATH, 'chi_tra', {
  logger: m => m.status === 'recognizing text' && process.stdout.write(`\r[Pass 1] ${Math.round(m.progress * 100)}%   `),
})
const tokens1 = extractTokens(r1.data.text)
console.log(`\r[Pass 1] done — ${tokens1.length} tokens`)

// ─── Pass 2: left column only, 3x upscale, PSM 4 ─────────────────────────────
// Crops to stock name column to isolate multi-line names (元大台灣50, 國泰費城半導體).
// 3x upscale + contrast boost improves character recognition at smaller font sizes.
process.stdout.write('[Pass 2] Left column (38%, 3x)... ')

const nameColWidth = Math.round(width * 0.38)
const buf2 = await sharp(IMAGE_PATH)
  .extract({ left: 0, top: 0, width: nameColWidth, height })
  .resize(nameColWidth * 3, height * 3, { kernel: 'lanczos3' })
  .greyscale()
  .linear(1.5, -50)   // mild contrast boost for small-font multi-line names
  .png()
  .toBuffer()

const r2 = await Tesseract.recognize(buf2, 'chi_tra', {
  logger: m => m.status === 'recognizing text' && process.stdout.write(`\r[Pass 2] ${Math.round(m.progress * 100)}%   `),
  tessedit_pageseg_mode: '4',
})
const tokens2 = extractTokens(r2.data.text)
console.log(`\r[Pass 2] done — ${tokens2.length} tokens`)

// ─── Merge unique tokens ──────────────────────────────────────────────────────
const seen = new Set()
const detected = []
for (const t of [...tokens1, ...tokens2]) {
  if (!seen.has(t)) { seen.add(t); detected.push(t) }
}

console.log()
console.log('All detected tokens:')
console.log(' ', detected.join('  '))
console.log()

// ─── Results ──────────────────────────────────────────────────────────────────
console.log('Results:')
console.log('─'.repeat(40))
let passed = 0, failed = 0

for (const { display, match } of EXPECTED) {
  const hit = detected.some(d => d.includes(match) || match.includes(d))
  if (hit) { console.log(`  PASS  ${display}`); passed++ }
  else      { console.log(`  FAIL  ${display}`); failed++ }
}

console.log('─'.repeat(40))
console.log(`  ${passed}/${EXPECTED.length} passed${failed > 0 ? ` (${failed} failed)` : ''}`)

if (failed > 0) {
  process.exit(1)
} else {
  console.log('\nAll expected stocks detected.')
}
