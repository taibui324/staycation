import type { TaskCategory, TaskPriority } from '@/types'
import { CATEGORY_COLORS, PRIORITY_COLORS } from '@/types'

interface FilterState {
  categories: TaskCategory[]
  priorities: TaskPriority[]
}

interface FilterBarProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
}

const CATEGORIES: TaskCategory[] = ['content', 'operations', 'review']
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']

export function FilterBar({ filters, onChange }: FilterBarProps) {
  function toggleCategory(c: TaskCategory) {
    const next = filters.categories.includes(c)
      ? filters.categories.filter(x => x !== c)
      : [...filters.categories, c]
    onChange({ ...filters, categories: next })
  }

  function togglePriority(p: TaskPriority) {
    const next = filters.priorities.includes(p)
      ? filters.priorities.filter(x => x !== p)
      : [...filters.priorities, p]
    onChange({ ...filters, priorities: next })
  }

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {/* Categories */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-400 font-medium">Category:</span>
        <button
          onClick={() => onChange({ ...filters, categories: [] })}
          className={`px-2 py-1 text-xs rounded-full border transition-colors ${
            filters.categories.length === 0
              ? 'bg-gray-700 text-white border-gray-700'
              : 'text-gray-500 border-gray-200 hover:border-gray-400'
          }`}
        >
          All
        </button>
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => toggleCategory(c)}
            className="px-2 py-1 text-xs rounded-full border capitalize transition-colors"
            style={{
              backgroundColor: filters.categories.includes(c) ? CATEGORY_COLORS[c] : 'white',
              borderColor: CATEGORY_COLORS[c],
              color: filters.categories.includes(c) ? 'white' : CATEGORY_COLORS[c],
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Priorities */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-400 font-medium">Priority:</span>
        <button
          onClick={() => onChange({ ...filters, priorities: [] })}
          className={`px-2 py-1 text-xs rounded-full border transition-colors ${
            filters.priorities.length === 0
              ? 'bg-gray-700 text-white border-gray-700'
              : 'text-gray-500 border-gray-200 hover:border-gray-400'
          }`}
        >
          All
        </button>
        {PRIORITIES.map(p => (
          <button
            key={p}
            onClick={() => togglePriority(p)}
            className="px-2 py-1 text-xs rounded-full border capitalize transition-colors"
            style={{
              backgroundColor: filters.priorities.includes(p) ? PRIORITY_COLORS[p] : 'white',
              borderColor: PRIORITY_COLORS[p],
              color: filters.priorities.includes(p) ? 'white' : PRIORITY_COLORS[p],
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}
