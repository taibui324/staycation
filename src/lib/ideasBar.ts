import type { Board } from '@/types'

/**
 * Returns the column with the highest position (rightmost column).
 */
export function getRightmostColumn(board: Board): Board['columns'][0] | null {
  if (!board.columns.length) return null
  return [...board.columns].sort((a, b) => b.position - a.position)[0]
}

/**
 * Returns the rightmost column id, or null if board is empty.
 */
export function getRightmostColumnId(board: Board): string | null {
  return getRightmostColumn(board)?.id ?? null
}
