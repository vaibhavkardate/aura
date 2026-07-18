import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Aura - GenAI Habit & Addiction Intervention',
  description: 'Overcome screen time, doomscrolling, and vaping with CBT and intelligent agentic intervention nudges.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        <main className="min-h-screen relative flex flex-col justify-between">
          {/* Background Mesh Orbs */}
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none -z-10" />
          <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-teal-900/15 rounded-full blur-[130px] pointer-events-none -z-10" />
          <div className="absolute top-[30%] left-[40%] w-[400px] h-[400px] bg-rose-900/10 rounded-full blur-[140px] pointer-events-none -z-10" />
          
          {children}
        </main>
      </body>
    </html>
  )
}
