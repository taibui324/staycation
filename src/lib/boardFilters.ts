import type { Task, TaskCategory, TaskPriority } from '@/types'

interface FilterState {
  categories: TaskCategory[]
  priorities: TaskPriority[]
}

/**
 * Returns tasks matching ALL active dimensions.
 * When a dimension's filter array is empty, all values pass.
 */
export function filterTasks(tasks: Task[], filters: FilterState): Task[] {
  return tasks.filter(task => {
    const categoryMatch =
      filters.categories.length === 0 ||
      (task.category !== null && filters.categories.includes(task.category))

    const priorityMatch =
      filters.priorities.length === 0 ||
      (task.priority !== null && filters.priorities.includes(task.priority))

    return categoryMatch && priorityMatch
  })
}
