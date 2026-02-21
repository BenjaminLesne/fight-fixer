import { createFileRoute } from '@tanstack/react-router'
import { Swords } from 'lucide-react'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <Swords className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-white mb-2">Fight Fixer</h1>
        <p className="text-gray-400">
          Log conflicts. See both sides. Resolve together.
        </p>
      </div>
    </div>
  )
}
