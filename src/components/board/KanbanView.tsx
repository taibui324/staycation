import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { BoardColumn } from './BoardColumn'
import { useBoard, useMoveTask, useCreateTask, useDeleteColumn } from '@/hooks/useBoard'
import { filterTasks } from '@/lib/boardFilters'
import type { Task, TaskCategory, TaskPriority } from '@/types'

interface FilterState { categories: TaskCategory[]; priorities: TaskPriority[] }

interface KanbanViewProps {
  filters: FilterState
  onTaskClick: (task: Task) => void
}

export function KanbanView({ filters, onTaskClick }: KanbanViewProps) {
  const { data: board } = useBoard()
  const moveTask = useMoveTask()
  const createTask = useCreateTask()
  const deleteColumn = useDeleteColumn()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  if (!board) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        Loading board…
      </div>
    )
  }

  const filteredColumns = board.columns.map(col => ({
    ...col,
    tasks: filterTasks(col.tasks, filters),
  }))

  function handleDragStart(event: DragStartEvent) {
    const taskId = event.active.id as string
    const task = board!.columns.flatMap(c => c.tasks).find(t => t.id === taskId)
    setActiveTask(task ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null)
    const { active, over } = event
    if (!over || !board) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find which column the task is currently in
    const sourceColumn = board.columns.find(c => c.tasks.some(t => t.id === activeId))
    const overColumn = board.columns.find(c => c.id === overId)
    const overTaskColumn = board.columns.find(c => c.tasks.some(t => t.id === overId))

    // Same-column: dropped on column background → use current position or end
    if (overColumn) {
      const task = sourceColumn?.tasks.find(t => t.id === activeId)
      const isSameColumn = sourceColumn?.id === overColumn.id
      const samePosition = isSameColumn && task && overColumn.tasks.indexOf(task) === overColumn.tasks.length
      if (!isSameColumn || !samePosition) {
        moveTask.mutate({
          taskId: activeId,
          targetColumnId: overColumn.id,
          position: overColumn.tasks.length,
        })
      }
      return
    }

    // Cross-column: dropped on a task card
    if (overTaskColumn) {
      const overIndex = overTaskColumn.tasks.findIndex(t => t.id === overId)
      moveTask.mutate({
        taskId: activeId,
        targetColumnId: overTaskColumn.id,
        position: overIndex >= 0 ? overIndex : 0,
      })
    }
  }

  function handleAddTask(columnId: string) {
    const title = window.prompt('Task title:')
    if (!title?.trim()) return
    createTask.mutate({ columnId, input: { title: title.trim() } })
  }

  function handleDeleteColumn(id: string) {
    if (!board) return
    const col = board.columns.find(c => c.id === id)
    if (!col) return
    if (col.tasks.length > 0) {
      if (!window.confirm(`Delete "${col.name}" and its ${col.tasks.length} task(s)?`)) return
    }
    deleteColumn.mutate(id)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {filteredColumns.map(column => (
          <BoardColumn
            key={column.id}
            column={column}
            onTaskClick={onTaskClick}
            onAddTask={handleAddTask}
            onDeleteColumn={handleDeleteColumn}
          />
        ))}

        {/* Add column placeholder */}
        <div className="flex items-center justify-center w-72 shrink-0 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-sm min-h-[120px]">
          Add columns from Board Settings
        </div>
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="bg-white rounded-lg border border-gray-100 p-3 shadow-xl opacity-90 w-72">
            <p className="text-sm font-medium text-gray-700">{activeTask.title}</p>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
