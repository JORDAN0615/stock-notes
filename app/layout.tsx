import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '股票筆記',
  description: '記錄自選股的題材與故事',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '股票筆記',
  },
}

export const viewport: Viewport = {
  themeColor: '#3b82f6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className="min-h-screen bg-slate-50 font-sans antialiased">
        <div className="mx-auto max-w-2xl">
          <header className="sticky top-0 z-10 border-b border-gray-100 bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <a href="/" className="text-lg font-semibold text-gray-900 tracking-tight">
                股票筆記
              </a>
              <nav className="flex gap-4 text-sm">
                <a href="/scan" className="text-gray-500 hover:text-blue-500 transition-colors">掃描</a>
                <a href="/list" className="text-gray-500 hover:text-blue-500 transition-colors">列表</a>
              </nav>
            </div>
          </header>
          <main className="px-4 py-6">{children}</main>
        </div>
      </body>
    </html>
  )
}
