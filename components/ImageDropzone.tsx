'use client'

import { useCallback, useRef, useState } from 'react'

type Props = {
  onFile: (file: File) => void
  disabled?: boolean
}

export default function ImageDropzone({ onFile, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return
      onFile(file)
    },
    [onFile]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
        dragging
          ? 'border-blue-400 bg-blue-50'
          : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <span className="text-5xl">📷</span>
      <div>
        <p className="font-semibold text-slate-600">點選或拖放截圖</p>
        <p className="mt-1 text-sm text-slate-400">支援 PNG、JPG、HEIC 等格式</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
