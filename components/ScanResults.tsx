'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { ScannedStock } from '@/lib/ocr'

type StockNote = {
  stockName: string
  stockCode: string | null
  noteText: string
}

type Props = {
  stocks: ScannedStock[]
}

export default function ScanResults({ stocks }: Props) {
  const [notes, setNotes] = useState<Record<string, StockNote>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (stocks.length === 0) {
      setLoading(false)
      return
    }
    Promise.all(
      stocks.map((s) =>
        fetch(`/api/notes/${encodeURIComponent(s.name)}`).then((r) => r.json() as Promise<StockNote>)
      )
    ).then((results) => {
      const map: Record<string, StockNote> = {}
      results.forEach((n) => { map[n.stockName] = n })
      setNotes(map)
      setLoading(false)
    })
  }, [stocks])

  if (stocks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50 p-6 text-center text-orange-600">
        <p className="font-medium">未識別到股票名稱</p>
        <p className="mt-1 text-sm">請確認截圖清晰且包含中文股票名稱</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-700">識別結果</h2>
        <span className="text-sm text-gray-400">共 {stocks.length} 支</span>
      </div>

      {loading ? (
        <div className="py-4 text-center text-sm text-gray-400">載入筆記中...</div>
      ) : (
        <div className="space-y-2">
          {stocks.map((s) => {
            const note = notes[s.name]
            const hasNote = note?.noteText && note.noteText.trim().length > 0
            const preview = hasNote
              ? note.noteText.split('\n').slice(0, 2).join(' ').slice(0, 80)
              : null

            return (
              <div
                key={s.name}
                className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">{s.name}</span>
                    {s.code && (
                      <span className="font-mono text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded">{s.code}</span>
                    )}
                  </div>
                  {hasNote ? (
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{preview}</p>
                  ) : (
                    <p className="mt-1 text-xs text-gray-400">尚未記錄</p>
                  )}
                </div>
                <Link
                  href={`/note/${encodeURIComponent(s.name)}`}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    hasNote
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {hasNote ? '編輯' : '新增筆記'}
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
