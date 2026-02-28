import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import SearchBox from '@/components/SearchBox'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const recentNotes = await prisma.stockNote.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 10,
    where: { noteText: { not: '' } },
  })

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-800">股票筆記</h1>
        <p className="mt-1 text-sm text-gray-400">記錄自選股的題材與故事</p>
      </div>

      <SearchBox />

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/scan"
          className="flex flex-col items-center justify-center rounded-xl bg-blue-500 p-5 text-white shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-3xl">📷</span>
          <span className="mt-2 font-semibold">掃描截圖</span>
          <span className="mt-0.5 text-xs text-blue-100">批量識別股票名稱</span>
        </Link>
        <Link
          href="/list"
          className="flex flex-col items-center justify-center rounded-xl bg-white p-5 text-gray-700 shadow-sm border border-gray-100 active:scale-95 transition-transform"
        >
          <span className="text-3xl">📋</span>
          <span className="mt-2 font-semibold">所有筆記</span>
          <span className="mt-0.5 text-xs text-gray-400">已記錄 {recentNotes.length > 0 ? '' : '0 '}股票</span>
        </Link>
      </div>

      {recentNotes.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">最近編輯</h2>
          <div className="space-y-2">
            {recentNotes.map((note) => (
              <Link
                key={note.stockName}
                href={`/note/${encodeURIComponent(note.stockName)}`}
                className="block rounded-xl bg-white p-4 shadow-sm border border-gray-100 active:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{note.stockName}</span>
                      {note.stockCode && (
                        <span className="font-mono text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded">{note.stockCode}</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{note.noteText}</p>
                  </div>
                  <span className="shrink-0 text-gray-300">›</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recentNotes.length === 0 && (
        <div className="rounded-xl bg-white border border-dashed border-gray-100 p-8 text-center">
          <p className="text-gray-400">還沒有筆記</p>
          <p className="mt-1 text-sm text-gray-300">掃描截圖或搜尋名稱來開始</p>
        </div>
      )}
    </div>
  )
}
