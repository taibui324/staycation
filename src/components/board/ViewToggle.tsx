interface ViewToggleProps {
  view: 'kanban' | 'calendar'
  onChange: (v: 'kanban' | 'calendar') => void
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1">
      {(['kanban', 'calendar'] as const).map(v => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors capitalize ${
            view === v ? 'bg-white text-rausch shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  )
}
