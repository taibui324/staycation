import { useParams } from 'react-router-dom'
import { PLATFORM_LABELS } from '@/types'

export function ChannelDetailPage() {
  const { platform } = useParams()
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            {PLATFORM_LABELS[platform as keyof typeof PLATFORM_LABELS] ?? 'Channel'} Detail
          </h2>
          <p className="text-sm text-gray-500 mt-1">Performance insights for your channel</p>
        </div>
      </div>
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
        <p className="text-gray-400 text-sm">Channel detail components coming soon…</p>
      </div>
    </div>
  )
}
