// Supabase generated Database type
// Run: supabase gen types typescript --project-id YOUR_PROJECT_ID
// to regenerate from your actual schema
import type {
  Profile, Channel, DailyMetric, RefreshJob, Booking,
  ManualEntry, Board, BoardColumn, Task,
} from './index'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'> & { id?: string }
        Update: Partial<Profile>
      }
      channels: {
        Row: Channel
        Insert: {
          id?: string
          user_id: string
          platform: string
          account_name: string
          account_id: string
          access_token?: string
          refresh_token?: string
          token_expires_at?: string
          is_active?: boolean
          connected_at?: string
        }
        Update: Partial<Channel>
      }
      metrics: {
        Row: DailyMetric
        Insert: {
          id?: string
          user_id: string
          channel_id: string
          date: string
          impressions: number
          reach: number
          engagement: number
          bookings: number
          revenue: number
          created_at?: string
        }
        Update: Partial<DailyMetric>
      }
      refresh_jobs: {
        Row: RefreshJob
        Insert: {
          id?: string
          channel_id: string
          last_synced_at?: string
          status: string
          error_message?: string
          next_retry_at?: string
        }
        Update: Partial<RefreshJob>
      }
      bookings: {
        Row: Booking
        Insert: {
          id?: string
          user_id: string
          channel_id?: string | null
          source: string
          external_id?: string | null
          guest_name: string
          guest_email?: string | null
          guest_phone?: string | null
          guest_count: number
          check_in: string
          check_out: string
          check_in_type?: string | null
          special_requests?: string | null
          revenue: number
          status: string
          created_at?: string
          synced_at?: string | null
        }
        Update: Partial<Booking>
      }
      manual_entries: {
        Row: ManualEntry
        Insert: {
          id?: string
          user_id: string
          date: string
          revenue: number
          bookings: number
          notes?: string | null
        }
        Update: Partial<ManualEntry>
      }
      boards: {
        Row: Board
        Insert: {
          id?: string
          user_id: string
          name?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Board>
      }
      board_columns: {
        Row: BoardColumn
        Insert: {
          id?: string
          board_id: string
          name: string
          emoji?: string | null
          color: string
          position: number
          created_at?: string
        }
        Update: Partial<BoardColumn>
      }
      tasks: {
        Row: Task
        Insert: {
          id?: string
          column_id: string
          title: string
          description?: string | null
          category?: string | null
          priority?: string | null
          due_date?: string | null
          position: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Task>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
