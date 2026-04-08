import { supabase } from '@/lib/supabase'
import type { Board, BoardColumn, Task, CreateColumnInput, UpdateColumnInput, CreateTaskInput, UpdateTaskInput } from '@/types'

export const boardService = {
  async getBoard(): Promise<Board | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: board } = await supabase
      .from('boards').select('*').eq('user_id', user.id).single()
    if (!board) return null

    const { data: columns } = await supabase
      .from('board_columns').select('*, tasks(*)').eq('board_id', board.id)
      .order('position', { ascending: true })

    return { ...(board as Board), columns: (columns ?? []) as BoardColumn[] }
  },

  async createColumn(boardId: string, input: CreateColumnInput): Promise<BoardColumn> {
    const { data: existing } = await supabase.from('board_columns')
      .select('position').eq('board_id', boardId).order('position', { ascending: false }).limit(1)
    const position = existing?.[0] ? (existing[0].position as number) + 1 : 0

    const { data, error } = await supabase.from('board_columns').insert({
      board_id: boardId, ...input, position,
    }).select('*, tasks(*)').single()
    if (error) throw error
    return data as BoardColumn
  },

  async updateColumn(id: string, input: UpdateColumnInput): Promise<BoardColumn> {
    const { data, error } = await supabase.from('board_columns')
      .update(input).eq('id', id).select('*, tasks(*)').single()
    if (error) throw error
    return data as BoardColumn
  },

  async deleteColumn(id: string): Promise<void> {
    const { error } = await supabase.from('board_columns').delete().eq('id', id)
    if (error) throw error
  },

  async reorderColumns(columnIds: string[]): Promise<void> {
    const updates = columnIds.map((id, position) =>
      supabase.from('board_columns').update({ position }).eq('id', id)
    )
    await Promise.all(updates)
  },

  async createTask(columnId: string, input: CreateTaskInput): Promise<Task> {
    const { data: existing } = await supabase.from('tasks')
      .select('position').eq('column_id', columnId).order('position', { ascending: false }).limit(1)
    const position = existing?.[0] ? (existing[0].position as number) + 1 : 0

    const { data, error } = await supabase.from('tasks').insert({
      column_id: columnId, ...input, position,
    }).select().single()
    if (error) throw error
    return data as Task
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const { data, error } = await supabase.from('tasks')
      .update(input).eq('id', id).select().single()
    if (error) throw error
    return data as Task
  },

  async deleteTask(id: string): Promise<void> {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw error
  },

  async moveTask(taskId: string, targetColumnId: string, position: number): Promise<void> {
    const { error } = await supabase.from('tasks')
      .update({ column_id: targetColumnId, position })
      .eq('id', taskId)
    if (error) throw error
  },
}

// Optimistic update helper
export function moveTaskOptimistic(
  board: Board | undefined,
  variables: { taskId: string; targetColumnId: string; position: number }
): Board | undefined {
  if (!board) return board
  return {
    ...board,
    columns: board.columns.map(col => {
      if (col.id === variables.targetColumnId) {
        const movedTask = board.columns.flatMap(c => c.tasks).find(t => t.id === variables.taskId)
        if (!movedTask) return col
        const otherTasks = col.tasks.filter(t => t.id !== variables.taskId)
        const updated = { ...movedTask, column_id: variables.targetColumnId, position: variables.position }
        const reordered = [...otherTasks.slice(0, variables.position), updated, ...otherTasks.slice(variables.position)]
        return { ...col, tasks: reordered }
      }
      return { ...col, tasks: col.tasks.filter(t => t.id !== variables.taskId) }
    }),
  }
}
