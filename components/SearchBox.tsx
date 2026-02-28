'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect, useRef, useCallback } from 'react'

type StockNote = {
  stockName: string
  stockCode: string | null
  noteText: string
}

export default function SearchBox() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<StockNote[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([])
      setShowDropdown(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/notes?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(data)
      setShowDropdown(true)
    } finally {
      setLoading(false)
    }
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(val), 300)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      router.push(`/note/${encodeURIComponent(trimmed)}`)
      setShowDropdown(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') setShowDropdown(false)
  }

  function handleSelect(stockName: string) {
    router.push(`/note/${encodeURIComponent(stockName)}`)
    setShowDropdown(false)
    setQuery('')
  }

  const hasInput = query.trim().length > 0

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          placeholder="輸入股票名稱或代碼"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) setShowDropdown(true) }}
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm disabled:opacity-40 active:scale-95 transition-transform"
          disabled={!hasInput}
        >
          查詢
        </button>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          {loading ? (
            <div className="px-4 py-3 text-sm text-gray-400">搜尋中...</div>
          ) : results.length > 0 ? (
            <ul>
              {results.map((note) => {
                const preview = note.noteText?.trim().split('\n')[0]?.slice(0, 40)
                return (
                  <li key={note.stockName}>
                    <button
                      type="button"
                      onClick={() => handleSelect(note.stockName)}
                      className="w-full border-b border-gray-100 px-4 py-3 text-left last:border-0 hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">{note.stockName}</span>
                        {note.stockCode && (
                          <span className="font-mono text-xs text-blue-600">{note.stockCode}</span>
                        )}
                      </div>
                      {preview && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">{preview}</p>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="px-4 py-3">
              <p className="text-sm text-gray-500">沒有符合的股票</p>
              {hasInput && (
                <button
                  type="button"
                  onClick={() => handleSelect(query.trim())}
                  className="mt-1 text-sm text-blue-600 hover:underline"
                >
                  直接新增「{query.trim()}」
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
