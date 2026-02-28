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
  themeColor: '#1d4ed8',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        <div className="mx-auto max-w-2xl">
          <header className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <a href="/" className="text-lg font-bold text-blue-700">
                📒 股票筆記
              </a>
              <nav className="flex gap-4 text-sm">
                <a href="/scan" className="text-gray-600 hover:text-blue-700">掃描</a>
                <a href="/list" className="text-gray-600 hover:text-blue-700">列表</a>
              </nav>
            </div>
          </header>
          <main className="px-4 py-6">{children}</main>
        </div>
      </body>
    </html>
  )
}
