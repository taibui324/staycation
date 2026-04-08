import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { boardService, moveTaskOptimistic } from '@/services/board'
import toast from 'react-hot-toast'
import type { Board, CreateColumnInput, UpdateColumnInput, CreateTaskInput, UpdateTaskInput } from '@/types'

export function useBoard() {
  return useQuery({
    queryKey: ['board'],
    queryFn: () => boardService.getBoard(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateColumn() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ boardId, input }: { boardId: string; input: CreateColumnInput }) =>
      boardService.createColumn(boardId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useUpdateColumn() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateColumnInput }) =>
      boardService.updateColumn(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useDeleteColumn() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => boardService.deleteColumn(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useReorderColumns() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (columnIds: string[]) => boardService.reorderColumns(columnIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useCreateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ columnId, input }: { columnId: string; input: CreateTaskInput }) =>
      boardService.createTask(columnId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useUpdateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      boardService.updateTask(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useDeleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => boardService.deleteTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  })
}

export function useMoveTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      taskId,
      targetColumnId,
      position,
    }: {
      taskId: string
      targetColumnId: string
      position: number
    }) => boardService.moveTask(taskId, targetColumnId, position),

    onMutate: async ({ taskId, targetColumnId, position }) => {
      await qc.cancelQueries({ queryKey: ['board'] })
      const previous = qc.getQueryData<Board>(['board'])
      qc.setQueryData<Board>(['board'], (old) => moveTaskOptimistic(old, { taskId, targetColumnId, position }))
      return { previous }
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) {
        qc.setQueryData(['board'], context.previous)
      }
      toast.error('Failed to move task. Changes reverted.')
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['board'] })
    },
  })
}
