import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, CalendarDays } from 'lucide-react'
import { format, parseISO, isPast } from 'date-fns'
import type { Task } from '@/types'
import { CATEGORY_COLORS, PRIORITY_COLORS } from '@/types'

interface TaskCardProps {
  task: Task
  onClick: (task: Task) => void
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const isOverdue = task.due_date ? isPast(parseISO(task.due_date)) : false

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm
                 hover:shadow-md cursor-pointer group transition-shadow"
      onClick={() => onClick(task)}
    >
      <div className="flex items-start gap-2">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0"
          onClick={e => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <p className="text-sm font-medium text-gray-700 line-clamp-2">{task.title}</p>

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {/* Category chip */}
            {task.category && (
              <span
                className="text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize"
                style={{
                  backgroundColor: `${CATEGORY_COLORS[task.category]}20`,
                  color: CATEGORY_COLORS[task.category],
                }}
              >
                {task.category}
              </span>
            )}

            {/* Priority dot */}
            {task.priority && (
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
                title={`Priority: ${task.priority}`}
              />
            )}

            {/* Due date */}
            {task.due_date && (
              <span
                className={`flex items-center gap-1 text-[10px] ${
                  isOverdue ? 'text-error' : 'text-gray-400'
                }`}
              >
                <CalendarDays className="w-3 h-3" />
                {format(parseISO(task.due_date), 'MMM d')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
