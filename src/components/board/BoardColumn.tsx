import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { TaskCard } from './TaskCard'
import type { BoardColumn as BoardColumnType, Task } from '@/types'

interface BoardColumnProps {
  column: BoardColumnType
  onTaskClick: (task: Task) => void
  onAddTask: (columnId: string) => void
  onDeleteColumn: (id: string) => void
}

export function BoardColumn({
  column,
  onTaskClick,
  onAddTask,
  onDeleteColumn,
}: BoardColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex flex-col w-72 shrink-0 bg-gray-50 rounded-xl border border-gray-100"
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 pt-3 pb-2 border-b border-gray-100"
        style={{ borderTop: `3px solid ${column.color}` }}
      >
        {/* Column drag */}
        <button
          {...attributes}
          {...listeners}
          className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-700 truncate">
            {column.emoji ? `${column.emoji} ` : ''}{column.name}
          </h3>
          <p className="text-xs text-gray-400">{column.tasks.length} tasks</p>
        </div>

        <button
          onClick={() => onDeleteColumn(column.id)}
          className="p-1 text-gray-300 hover:text-error rounded transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Task list */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[60vh]">
        <SortableContext
          items={column.tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map(task => (
            <TaskCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>
      </div>

      {/* Add card */}
      <button
        onClick={() => onAddTask(column.id)}
        className="flex items-center gap-2 mx-2 mb-2 px-3 py-2 text-sm text-gray-400
                   hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add card
      </button>
    </div>
  )
}
