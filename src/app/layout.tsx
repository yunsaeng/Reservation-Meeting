import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '회의실 예약 시스템',
  description: '회의실 예약 및 관리 시스템',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gray-50">
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  )
}
