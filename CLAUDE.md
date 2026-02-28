# 股票筆記 Web App

## 專案背景
使用者自選股太多，忘記當初加入的原因（題材/故事）。
**主要情境**：截圖券商 App 的自選股列表 → Web App 自動 OCR 辨識所有股票代碼 → 顯示每支股票的筆記摘要，快速批量回顧。

## 啟動方式
```bash
# 開發（讓手機連）
npm run dev -- --hostname 0.0.0.0

# 生產
npm run build && npm start
```

## 技術選型

| 層次 | 技術 | 注意事項 |
|------|------|----------|
| 前端 + 後端 | Next.js 16（App Router） | 用 Turbopack，不是 webpack |
| ORM | Prisma v7 | schema.prisma 不放 url（v7 breaking change）|
| 資料庫 | SQLite | 路徑：`prisma/dev.db` |
| OCR | Tesseract.js v7 | 瀏覽器端執行，動態 import |
| 樣式 | Tailwind CSS v4 | |
| PWA | next-pwa | dev 模式停用 |

## DB Schema
```prisma
model StockNote {
  stockCode String   @id
  stockName String?
  noteText  String   @default("")
  updatedAt DateTime @updatedAt
}
```

## 路由結構
```
/              → 首頁（搜尋框 + 最近編輯）
/scan          → OCR 掃描頁
/note/[code]   → 個別股票筆記編輯
/list          → 所有筆記列表
/api/notes              → GET 全部
/api/notes/[code]       → GET / POST / DELETE
```

## 重要實作細節

### Prisma v7 設定
`schema.prisma` 裡 datasource **不放 url**，改在 `lib/prisma.ts` 用 adapter：
```ts
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
const adapter = new PrismaBetterSqlite3({ url: DB_PATH })
const prisma = new PrismaClient({ adapter } as any)
```
DATABASE_URL 在 `.env`：`file:./prisma/dev.db`

### Tesseract.js OCR
- `lib/ocr.ts` — 使用 `chi_tra+eng`，過濾 4-5 位數字（排除年份 1900-2099）
- scan 頁面動態 import（避免 SSR 問題）
- 首次使用需下載語言包，要告知使用者

### next.config.ts
用 `turbopack: {}` 而非 webpack config：
```ts
const nextConfig: NextConfig = {
  turbopack: {},
}
```

## 檔案結構
```
app/
  page.tsx                  ← 首頁（Server Component）
  layout.tsx                ← 全站 layout + header nav
  scan/page.tsx             ← OCR 掃描（Client Component）
  note/[code]/page.tsx      ← 筆記編輯（Client Component）
  list/page.tsx             ← 列表（Server Component）
  api/notes/route.ts
  api/notes/[code]/route.ts
components/
  SearchBox.tsx             ← Client Component
  ImageDropzone.tsx         ← 拖放上傳
  ScanResults.tsx           ← 識別結果列表
lib/
  prisma.ts                 ← Prisma singleton
  ocr.ts                    ← Tesseract 封裝
prisma/
  schema.prisma
  dev.db                    ← SQLite 資料庫
public/
  manifest.json             ← PWA manifest
  icon-192.png
  icon-512.png
```

## 未完成 / 待優化
- [ ] PWA 需要 HTTPS 才能完整安裝到桌面（目前 Safari「加入主畫面」可用）
- [ ] 部署：建議 Railway 或 Render（SQLite 需要持久化 disk，不適合 Vercel）
- [ ] OCR 準確率優化（可考慮前處理圖片對比度）
- [ ] 股票名稱可串接外部 API 自動帶入
