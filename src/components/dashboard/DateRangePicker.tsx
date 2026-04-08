import type { DateRange } from '@/types'
import { DATE_RANGE_LABELS } from '@/types'

const RANGES: DateRange[] = ['7d', '30d', '90d']

interface DateRangePickerProps {
  value: DateRange
  onChange: (range: DateRange) => void
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
      {RANGES.map(range => (
        <button
          key={range}
          onClick={() => onChange(range)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            value === range
              ? 'bg-white text-rausch shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {DATE_RANGE_LABELS[range]}
        </button>
      ))}
    </div>
  )
}
