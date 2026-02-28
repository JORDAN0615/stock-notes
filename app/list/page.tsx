import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ListPage() {
  const notes = await prisma.stockNote.findMany({
    orderBy: { updatedAt: 'desc' },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">所有筆記</h1>
        <span className="text-sm text-gray-400">{notes.length} 支股票</span>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-xl bg-white border border-dashed border-gray-200 p-8 text-center text-gray-400">
          <p>還沒有任何筆記</p>
          <Link href="/scan" className="mt-2 block text-sm text-blue-600">
            掃描截圖來開始 →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => (
            <Link
              key={note.stockName}
              href={`/note/${encodeURIComponent(note.stockName)}`}
              className="block rounded-xl bg-white p-4 shadow-sm border border-gray-100 active:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">{note.stockName}</span>
                    {note.stockCode && (
                      <span className="font-mono text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded">{note.stockCode}</span>
                    )}
                    {!note.noteText && (
                      <span className="text-xs text-gray-400">（尚無筆記）</span>
                    )}
                  </div>
                  {note.noteText && (
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{note.noteText}</p>
                  )}
                </div>
                <span className="shrink-0 text-gray-300">›</span>
              </div>
              <p className="mt-2 text-xs text-gray-300">
                {new Date(note.updatedAt).toLocaleDateString('zh-TW')}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
