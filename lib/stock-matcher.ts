/**
 * Matches raw OCR tokens against the official Taiwan stock list.
 * Returns ScannedStock[] with official names and codes instead of raw OCR text.
 *
 * Priority (lower = better):
 *   1. Exact match:           token === stock.name
 *   2. Token contains name:   token.includes(stock.name)  (OCR added noise)
 *   3. Name contains token:   stock.name.includes(token)  (OCR got partial)
 *   4. Bigram overlap:        any 2 consecutive chars of token in stock.name
 *
 * Tie-break within same priority: prefer longer stock.name (more specific).
 */

import type { TaiwanStock } from './stock-list'
import type { ScannedStock } from './ocr'

function hasBigramOverlap(token: string, stockName: string): boolean {
  for (let i = 0; i < token.length - 1; i++) {
    const bigram = token.slice(i, i + 2)
    if (stockName.includes(bigram)) return true
  }
  return false
}

export function matchStocks(
  ocrTokens: string[],
  stockList: TaiwanStock[]
): ScannedStock[] {
  const results: ScannedStock[] = []
  const usedCodes = new Set<string>() // prevent duplicate stocks in output

  for (const token of ocrTokens) {
    let bestStock: TaiwanStock | null = null
    let bestPriority = 5

    for (const stock of stockList) {
      let priority: number

      if (token === stock.name) {
        priority = 1
      } else if (stock.name.length >= 2 && token.includes(stock.name)) {
        priority = 2
      } else if (token.length >= 2 && stock.name.includes(token)) {
        priority = 3
      } else if (token.length >= 2 && hasBigramOverlap(token, stock.name)) {
        priority = 4
      } else {
        continue
      }

      const isBetter =
        priority < bestPriority ||
        (priority === bestPriority &&
          stock.name.length > (bestStock?.name.length ?? 0))

      if (isBetter) {
        bestPriority = priority
        bestStock = stock
      }
    }

    if (bestStock && !usedCodes.has(bestStock.code)) {
      usedCodes.add(bestStock.code)
      results.push({ name: bestStock.name, code: bestStock.code })
    }
  }

  return results
}
