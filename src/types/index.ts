// ============================================
// Platform & Enum Types
// ============================================

export type Platform = 'instagram' | 'facebook' | 'tiktok' | 'booking' | 'airbnb'
export type BookingSource = 'airbnb' | 'booking' | 'manual'
export type BookingStatus = 'upcoming' | 'active' | 'completed' | 'cancelled'
export type TaskCategory = 'content' | 'operations' | 'review'
export type TaskPriority = 'low' | 'medium' | 'high'
export type CheckInType = 'self' | 'meet'
export type RefreshJobStatus = 'success' | 'failed' | 'pending'
export type DateRange = '7d' | '30d' | '90d'

// ============================================
// Core Entities
// ============================================

export interface Profile {
  id: string
  full_name: string
  avatar_url: string | null
  timezone: string
  created_at: string
}

export interface Channel {
  id: string
  user_id: string
  platform: Platform
  account_name: string
  account_id: string
  access_token: string      // encrypted at rest
  refresh_token: string     // encrypted at rest
  token_expires_at: string
  is_active: boolean
  connected_at: string
}

export interface DailyMetric {
  id: string
  user_id: string
  channel_id: string
  date: string
  impressions: number
  reach: number
  engagement: number
  bookings: number
  revenue: number
  created_at: string
}

export interface RefreshJob {
  id: string
  channel_id: string
  last_synced_at: string
  status: RefreshJobStatus
  error_message: string | null
  next_retry_at: string | null
}

export interface Booking {
  id: string
  user_id: string
  channel_id: string | null
  source: BookingSource
  external_id: string | null
  guest_name: string
  guest_email: string | null
  guest_phone: string | null
  guest_count: number
  check_in: string
  check_out: string
  check_in_type: CheckInType | null
  special_requests: string | null
  revenue: number
  status: BookingStatus
  created_at: string
  synced_at: string | null
}

export interface ManualEntry {
  id: string
  user_id: string
  date: string
  revenue: number
  bookings: number
  notes: string | null
}

// ============================================
// Board Entities
// ============================================

export interface Board {
  id: string
  user_id: string
  name: string
  columns: BoardColumn[]
  created_at: string
  updated_at: string
}

export interface BoardColumn {
  id: string
  board_id: string
  name: string
  emoji: string | null
  color: string
  position: number
  tasks: Task[]
  created_at: string
}

export interface Task {
  id: string
  column_id: string
  title: string
  description: string | null
  category: TaskCategory | null
  priority: TaskPriority | null
  due_date: string | null
  position: number
  created_at: string
  updated_at: string
}

// ============================================
// Derived / Computed Types
// ============================================

export interface MetricsByChannel {
  channel: Channel
  currentPeriod: {
    impressions: number
    reach: number
    engagement: number
    bookings: number
    revenue: number
  }
  previousPeriod: {
    impressions: number
    reach: number
    engagement: number
    bookings: number
    revenue: number
  }
  percentChange: number
  sparklineData: number[]
}

export interface TrendDataPoint {
  date: string
  impressions: number
  engagement: number
}

export interface ChannelMixEntry {
  platform: Platform
  percentage: number
  totalMetric: number
}

// ============================================
// Form Input Types
// ============================================

export interface ManualBookingInput {
  guest_name: string
  guest_email?: string
  guest_phone?: string
  guest_count: number
  check_in: string
  check_out: string
  check_in_type?: CheckInType
  special_requests?: string
  revenue: number
  notes?: string
}

export interface ManualRevenueInput {
  date: string
  revenue: number
  bookings: number
  notes?: string
}

export interface CreateColumnInput {
  name: string
  emoji?: string
  color: string
}

export interface UpdateColumnInput {
  name?: string
  emoji?: string
  color?: string
}

export interface CreateTaskInput {
  title: string
  description?: string
  category?: TaskCategory
  priority?: TaskPriority
  due_date?: string
}

export type UpdateTaskInput = Partial<CreateTaskInput>

// ============================================
// Utility Maps
// ============================================

export const PLATFORM_COLORS: Record<Platform, string> = {
  instagram: '#E4405F',
  facebook: '#1877F2',
  tiktok: '#000000',
  booking: '#003580',
  airbnb: '#FF385C',
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  booking: 'Booking.com',
  airbnb: 'Airbnb',
}

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  content: '#10B981',
  operations: '#F59E0B',
  review: '#8B5CF6',
}

export const DATE_RANGE_LABELS: Record<DateRange, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
}
