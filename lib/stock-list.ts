/**
 * Fetches the complete Taiwan stock list from TWSE (上市) and TPEX (上櫃) APIs.
 * Caches in localStorage for 24 hours. Supports offline use via stale cache.
 */

export type TaiwanStock = { code: string; name: string }

const CACHE_KEY = 'tw_stock_list_v1'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

// TWSE OpenAPI — public, CORS-open
const TWSE_URL = 'https://openapi.twse.com.tw/v1/opendata/t187ap03_L' // 上市
const TPEX_URL = 'https://openapi.twse.com.tw/v1/opendata/t187ap03_O' // 上櫃

type CacheEntry = { stocks: TaiwanStock[]; fetchedAt: number }

function readCache(): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as CacheEntry
  } catch {
    return null
  }
}

function writeCache(stocks: TaiwanStock[]): void {
  try {
    const entry: CacheEntry = { stocks, fetchedAt: Date.now() }
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry))
  } catch {
    // localStorage full or unavailable (private mode) — ignore
  }
}

function parseResponse(data: Record<string, string>[]): TaiwanStock[] {
  return data
    .map((item) => ({
      code: (item['公司代號'] ?? '').trim(),
      name: (item['公司簡稱'] ?? '').trim(),
    }))
    .filter((s) => s.code && s.name && /^\d+$/.test(s.code))
}

export async function getStockList(): Promise<TaiwanStock[]> {
  // 1. Return fresh cache immediately
  const cached = readCache()
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.stocks
  }

  // 2. Fetch TWSE + TPEX in parallel
  try {
    console.log('[StockList] Fetching from TWSE/TPEX...')
    const [twseRes, tpexRes] = await Promise.all([
      fetch(TWSE_URL),
      fetch(TPEX_URL).catch(() => null), // TPEX is optional
    ])

    const twseData: Record<string, string>[] = await twseRes.json()
    const tpexData: Record<string, string>[] = tpexRes?.ok
      ? await tpexRes.json()
      : []

    // Merge, deduplicate by code (TWSE takes precedence)
    const map = new Map<string, TaiwanStock>()
    for (const s of [...parseResponse(twseData), ...parseResponse(tpexData)]) {
      if (!map.has(s.code)) map.set(s.code, s)
    }

    const stocks = Array.from(map.values())
    console.log('[StockList] Fetched', stocks.length, 'stocks, sample:', stocks.slice(0, 3))
    writeCache(stocks)
    return stocks
  } catch (err) {
    // Network failed — return stale cache if available, else empty list
    console.error('[StockList] Fetch failed:', err)
    return cached?.stocks ?? []
  }
}
