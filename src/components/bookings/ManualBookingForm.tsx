import { useState } from 'react'
import type { ManualBookingInput, CheckInType } from '@/types'
import { useCreateManualBooking } from '@/hooks/useBookings'
import toast from 'react-hot-toast'

interface ValidationErrors {
  guest_name?: string
  check_in?: string
  check_out?: string
}

function validate(input: Partial<ManualBookingInput>): ValidationErrors {
  const errors: ValidationErrors = {}
  if (!input.guest_name?.trim()) errors.guest_name = 'Guest name is required'
  if (input.guest_count !== undefined && input.guest_count < 1)
    errors.guest_name = 'Guest count must be at least 1'
  if (!input.check_in) errors.check_in = 'Check-in date is required'
  if (!input.check_out) errors.check_out = 'Check-out date is required'
  if (input.check_in && input.check_out && input.check_in >= input.check_out)
    errors.check_out = 'Check-out must be after check-in'
  if (input.revenue !== undefined && input.revenue < 0)
    errors.guest_name = 'Revenue cannot be negative'
  return errors
}

export function ManualBookingForm() {
  const [form, setForm] = useState<Partial<ManualBookingInput>>({
    guest_count: 1,
    check_in_type: 'self',
    revenue: 0,
  })
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [success, setSuccess] = useState(false)
  const mutation = useCreateManualBooking()

  function update(field: keyof ManualBookingInput, value: string | number) {
    setForm(prev => ({ ...prev, [field]: value }))
    // Clear error on change
    if (field in errors) setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    setSuccess(false)
    try {
      await mutation.mutateAsync(form as ManualBookingInput)
      setSuccess(true)
      setForm({ guest_count: 1, check_in_type: 'self', revenue: 0 })
      setErrors({})
    } catch {
      toast.error('Failed to create booking. Please try again.')
    }
  }

  const errorStyle = '0 0 0 2px #c13515'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Guest Name <span className="text-error">*</span>
          </label>
          <input
            type="text"
            value={form.guest_name ?? ''}
            onChange={e => update('guest_name', e.target.value)}
            placeholder="Jane Smith"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
            style={errors.guest_name ? { boxShadow: errorStyle, borderColor: '#c13515' } : {}}
          />
          {errors.guest_name && (
            <p className="mt-1 text-xs text-error">{errors.guest_name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={form.guest_email ?? ''}
            onChange={e => update('guest_email', e.target.value)}
            placeholder="jane@email.com"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            type="tel"
            value={form.guest_phone ?? ''}
            onChange={e => update('guest_phone', e.target.value)}
            placeholder="+1 555 000 0000"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Guest Count</label>
          <input
            type="number"
            min={1}
            value={form.guest_count ?? 1}
            onChange={e => update('guest_count', Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Check-in <span className="text-error">*</span>
          </label>
          <input
            type="date"
            value={form.check_in ?? ''}
            onChange={e => update('check_in', e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
            style={errors.check_in ? { boxShadow: errorStyle, borderColor: '#c13515' } : {}}
          />
          {errors.check_in && (
            <p className="mt-1 text-xs text-error">{errors.check_in}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Check-out <span className="text-error">*</span>
          </label>
          <input
            type="date"
            value={form.check_out ?? ''}
            onChange={e => update('check_out', e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
            style={errors.check_out ? { boxShadow: errorStyle, borderColor: '#c13515' } : {}}
          />
          {errors.check_out && (
            <p className="mt-1 text-xs text-error">{errors.check_out}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Check-in Type
          </label>
          <select
            value={form.check_in_type ?? 'self'}
            onChange={e => update('check_in_type', e.target.value as CheckInType)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors bg-white"
          >
            <option value="self">Self Check-in</option>
            <option value="meet">Meet & Greet</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Revenue ($)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={form.revenue ?? 0}
            onChange={e => update('revenue', Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                       focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
        <textarea
          value={form.special_requests ?? ''}
          onChange={e => update('special_requests', e.target.value)}
          rows={2}
          placeholder="Any notes from the guest…"
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                     focus:outline-none transition-colors resize-none"
        />
      </div>

      {success && (
        <p className="text-sm text-success font-medium bg-success-bg px-3 py-2 rounded-lg">
          Booking created successfully!
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="px-6 py-2.5 bg-rausch text-white text-sm font-medium rounded-lg
                   hover:bg-rausch-hover transition-colors disabled:opacity-60"
      >
        {mutation.isPending ? 'Saving…' : 'Add Booking'}
      </button>
    </form>
  )
}
