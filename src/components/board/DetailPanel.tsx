import { X } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { useState } from 'react'
import type { Task, Booking } from '@/types'
import { useUpdateTask, useDeleteTask } from '@/hooks/useBoard'

interface DetailPanelProps {
  open: boolean
  onClose: () => void
  task?: Task | null
  booking?: Booking | null
}

export function DetailPanel({ open, onClose, task, booking }: DetailPanelProps) {
  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 md:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 inset-y-0 w-full max-w-md bg-white shadow-dropdown
                      z-50 flex flex-col"
        style={{ maxWidth: '400px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            {task ? 'Task Details' : 'Booking Details'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {task && <TaskDetailContent task={task} />}
          {booking && <BookingDetailContent booking={booking} />}
        </div>
      </div>
    </>
  )
}

function TaskDetailContent({ task }: { task: Task }) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  async function handleSave() {
    await updateTask.mutateAsync({ id: task.id, input: { title, description: description || undefined } })
  }

  async function handleDelete() {
    if (!confirm('Delete this task?')) return
    await deleteTask.mutateAsync(task.id)
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm resize-none"
        />
      </div>
      {task.due_date && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Due Date</label>
          <p className="text-sm text-gray-700">{format(parseISO(task.due_date), 'MMMM d, yyyy')}</p>
        </div>
      )}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleSave}
          disabled={updateTask.isPending}
          className="flex-1 py-2 bg-rausch text-white text-sm font-medium rounded-lg
                     hover:bg-rausch-hover transition-colors disabled:opacity-60"
        >
          Save
        </button>
        <button
          onClick={handleDelete}
          className="flex items-center gap-1 px-4 py-2 text-red-500 hover:bg-red-50
                     text-sm font-medium rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          Delete
        </button>
      </div>
    </div>
  )
}

function BookingDetailContent({ booking }: { booking: Booking }) {
  return (
    <div className="space-y-4">
      {[
        { label: 'Guest', value: booking.guest_name },
        { label: 'Email', value: booking.guest_email ?? '—' },
        { label: 'Phone', value: booking.guest_phone ?? '—' },
        { label: 'Check-in', value: booking.check_in },
        { label: 'Check-out', value: booking.check_out },
        { label: 'Guests', value: `${booking.guest_count}` },
        { label: 'Check-in Type', value: booking.check_in_type ?? '—' },
        { label: 'Revenue', value: `$${booking.revenue.toFixed(2)}` },
        { label: 'Status', value: booking.status },
        { label: 'Source', value: booking.source },
      ].map(({ label, value }) => (
        <div key={label}>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-sm text-gray-700 mt-0.5">{value}</p>
        </div>
      ))}
      {booking.special_requests && (
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Special Requests</p>
          <p className="text-sm text-gray-700 mt-0.5">{booking.special_requests}</p>
        </div>
      )}
    </div>
  )
}