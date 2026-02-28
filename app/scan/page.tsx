'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import ImageDropzone from '@/components/ImageDropzone'
import type { ScannedStock } from '@/lib/ocr'

const ScanResults = dynamic(() => import('@/components/ScanResults'), { ssr: false })

type ScanState =
  | { status: 'idle' }
  | { status: 'scanning'; progress: number }
  | { status: 'done'; stocks: ScannedStock[] }
  | { status: 'error'; message: string }

export default function ScanPage() {
  const [state, setState] = useState<ScanState>({ status: 'idle' })

  const handleFile = useCallback(async (file: File) => {
    setState({ status: 'scanning', progress: 0 })
    try {
      const { scanImage } = await import('@/lib/ocr')
      const stocks = await scanImage(file, (p) =>
        setState({ status: 'scanning', progress: p })
      )
      setState({ status: 'done', stocks })
    } catch (err) {
      setState({ status: 'error', message: String(err) })
    }
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <a href="/" className="text-gray-400 hover:text-gray-700 text-xl">‹</a>
        <h1 className="text-xl font-bold text-gray-900">掃描截圖</h1>
      </div>

      <ImageDropzone
        onFile={handleFile}
        disabled={state.status === 'scanning'}
      />

      {state.status === 'scanning' && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>OCR 識別中...</span>
            <span>{state.progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-blue-400 transition-all duration-200"
              style={{ width: `${state.progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 text-center">
            首次使用需下載語言包，請稍候...
          </p>
        </div>
      )}

      {state.status === 'done' && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-emerald-600 font-medium">✓ 識別完成</p>
            <button
              onClick={() => setState({ status: 'idle' })}
              className="text-sm text-blue-600 hover:underline"
            >
              重新掃描
            </button>
          </div>
          <ScanResults stocks={state.stocks} />
        </>
      )}

      {state.status === 'error' && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-600 text-sm">
          <p className="font-medium">識別失敗</p>
          <p className="mt-1 text-xs">{state.message}</p>
          <button
            onClick={() => setState({ status: 'idle' })}
            className="mt-2 text-red-700 underline"
          >
            重試
          </button>
        </div>
      )}

      {state.status === 'idle' && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
          <p className="font-medium">使用說明</p>
          <ol className="mt-2 space-y-1 text-slate-500 list-decimal list-inside">
            <li>在券商 App 截圖自選股列表</li>
            <li>點選上方區域選取截圖</li>
            <li>等待 OCR 自動識別股票代碼</li>
            <li>點選任一股票查看或編輯筆記</li>
          </ol>
        </div>
      )}
    </div>
  )
}
