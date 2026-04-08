import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export function ManualRevenueForm() {
  const [form, setForm] = useState({ date: '', revenue: 0, bookings: 0, notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const qc = useQueryClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.date || form.revenue <= 0) {
      toast.error('Date and revenue are required')
      return
    }
    setSubmitting(true)
    try {
      const { error } = await supabase.from('manual_entries').insert({
        date: form.date,
        revenue: form.revenue,
        bookings: form.bookings,
        notes: form.notes || null,
      })
      if (error) throw error
      toast.success('Revenue entry added')
      setForm({ date: '', revenue: 0, bookings: 0, notes: '' })
      qc.invalidateQueries({ queryKey: ['revenue'] })
    } catch {
      toast.error('Failed to add revenue entry')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
          <input
            type="date"
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Revenue ($)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={form.revenue}
            onChange={e => setForm(f => ({ ...f, revenue: Number(e.target.value) }))}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Bookings</label>
          <input
            type="number"
            min={0}
            value={form.bookings}
            onChange={e => setForm(f => ({ ...f, bookings: Number(e.target.value) }))}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
        <input
          type="text"
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="Optional notes…"
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-rausch text-white text-sm font-medium rounded-lg
                   hover:bg-rausch-hover transition-colors disabled:opacity-60"
      >
        {submitting ? 'Saving…' : 'Add Entry'}
      </button>
    </form>
  )
}
