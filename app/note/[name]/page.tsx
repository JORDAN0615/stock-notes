'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'

type StockNote = {
  stockName: string
  stockCode: string | null
  noteText: string
  updatedAt: string | null
}

export default function NotePage() {
  const params = useParams()
  const router = useRouter()
  const name = decodeURIComponent(params.name as string)

  const [note, setNote] = useState<StockNote | null>(null)
  const [noteText, setNoteText] = useState('')
  const [stockCode, setStockCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/notes/${encodeURIComponent(name)}`)
      .then((r) => r.json())
      .then((data: StockNote) => {
        setNote(data)
        setNoteText(data.noteText || '')
        setStockCode(data.stockCode || '')
        setLoading(false)
      })
  }, [name])

  const handleSave = useCallback(async () => {
    setSaving(true)
    await fetch(`/api/notes/${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noteText, stockCode: stockCode || undefined }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [name, noteText, stockCode])

  const handleDelete = useCallback(async () => {
    if (!confirm('確定要刪除這則筆記嗎？')) return
    await fetch(`/api/notes/${encodeURIComponent(name)}`, { method: 'DELETE' })
    router.push('/list')
  }, [name, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-400">
        載入中...
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="text-gray-400 hover:text-gray-700 text-xl"
          aria-label="返回"
        >
          ‹
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-600">股票代碼（選填）</label>
        <input
          type="text"
          placeholder="如：2330"
          value={stockCode}
          onChange={(e) => setStockCode(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-600">筆記</label>
        <textarea
          placeholder="記錄這支股票的題材、故事、觀察..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={10}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-sm disabled:opacity-60 active:scale-95 transition-transform"
        >
          {saving ? '儲存中...' : saved ? '✓ 已儲存' : '儲存'}
        </button>
        {note?.updatedAt && (
          <button
            onClick={handleDelete}
            className="rounded-xl border border-red-200 px-4 py-3 text-red-500 hover:bg-red-50 active:scale-95 transition-transform"
          >
            刪除
          </button>
        )}
      </div>

      {note?.updatedAt && (
        <p className="text-center text-xs text-gray-400">
          最後更新：{new Date(note.updatedAt).toLocaleString('zh-TW')}
        </p>
      )}
    </div>
  )
}
