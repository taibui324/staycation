import { useState } from 'react'
import { ViewToggle } from '@/components/board/ViewToggle'
import { FilterBar } from '@/components/board/FilterBar'
import { IdeasBar } from '@/components/board/IdeasBar'
import { KanbanView } from '@/components/board/KanbanView'
import { DetailPanel } from '@/components/board/DetailPanel'
import { useCreateTask, useBoard } from '@/hooks/useBoard'
import { getRightmostColumnId } from '@/lib/ideasBar'
import type { Task, TaskCategory, TaskPriority } from '@/types'

interface FilterState { categories: TaskCategory[]; priorities: TaskPriority[] }

export function BoardPage() {
  const [view, setView] = useState<'kanban' | 'calendar'>('kanban')
  const [filters, setFilters] = useState<FilterState>({ categories: [], priorities: [] })
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const { data: board } = useBoard()
  const createTask = useCreateTask()

  function handleTaskClick(task: Task) {
    setSelectedTask(task)
    setDetailOpen(true)
  }

  async function handleIdeaSubmit(title: string) {
    if (!board) return
    const columnId = getRightmostColumnId(board)
    if (!columnId) return
    await createTask.mutateAsync({ columnId, input: { title } })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <ViewToggle view={view} onChange={setView} />
          <FilterBar filters={filters} onChange={setFilters} />
        </div>
        <div className="w-80">
          <IdeasBar onSubmit={handleIdeaSubmit} />
        </div>
      </div>

      {/* Board */}
      {view === 'kanban' ? (
        <KanbanView filters={filters} onTaskClick={handleTaskClick} />
      ) : (
        <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
          Calendar view — coming soon
        </div>
      )}

      {/* Detail panel */}
      <DetailPanel
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        task={selectedTask}
      />
    </div>
  )
}