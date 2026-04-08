import { useState } from 'react'
import { Plus, Lightbulb } from 'lucide-react'

interface IdeasBarProps {
  onSubmit: (title: string) => void
}

export function IdeasBar({ onSubmit }: IdeasBarProps) {
  const [value, setValue] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit(value.trim())
    setValue('')
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
        <Lightbulb className="w-4 h-4 text-gray-400" />
      </div>
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Capture an idea… (press Enter)"
        className="w-full pl-9 pr-12 py-2.5 rounded-xl border border-gray-200 bg-white text-sm
                   focus:outline-none focus:ring-2 focus:ring-rausch/30 focus:border-rausch transition-colors"
      />
      {value.trim() && (
        <button
          type="submit"
          className="absolute inset-y-0 right-2 flex items-center px-2 text-rausch hover:bg-rausch/10 rounded-lg"
        >
          <Plus className="w-4 h-4" />
        </button>
      )}
    </form>
  )
}
