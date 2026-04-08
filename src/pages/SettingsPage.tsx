import { useAuth } from '@/contexts/AuthContext'

export function SettingsPage() {
  const { profile, updateProfile, signOut } = useAuth()
  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage your account and preferences</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-100">
        <div className="p-5">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Profile</h3>
          <div className="mt-3 space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Full Name</label>
              <input
                type="text"
                value={profile?.full_name ?? ''}
                onChange={e => updateProfile({ full_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                           focus:outline-none focus:ring-2 focus:ring-rausch/30 focus:border-rausch"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Timezone</label>
              <input
                type="text"
                value={profile?.timezone ?? 'Asia/Ho_Chi_Minh'}
                onChange={e => updateProfile({ timezone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm
                           focus:outline-none focus:ring-2 focus:ring-rausch/30 focus:border-rausch"
              />
            </div>
          </div>
        </div>

        <div className="p-5">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Account</h3>
          <button
            onClick={signOut}
            className="mt-3 text-sm text-red-500 hover:text-red-600 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
