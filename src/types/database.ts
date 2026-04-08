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
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id'>>
      }
      channels: {
        Row: Channel
        Insert: Omit<Channel, 'id' | 'connected_at'>
        Update: Partial<Omit<Channel, 'id'>>
      }
      metrics: {
        Row: DailyMetric
        Insert: DailyMetric
        Update: Partial<DailyMetric>
      }
      refresh_jobs: {
        Row: RefreshJob
        Insert: Omit<RefreshJob, 'id'>
        Update: Partial<Omit<RefreshJob, 'id'>>
      }
      bookings: {
        Row: Booking
        Insert: Omit<Booking, 'id' | 'created_at'>
        Update: Partial<Omit<Booking, 'id'>>
      }
      manual_entries: {
        Row: ManualEntry
        Insert: Omit<ManualEntry, 'id'>
        Update: Partial<Omit<ManualEntry, 'id'>>
      }
      boards: {
        Row: Board
        Insert: Omit<Board, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Board, 'id'>>
      }
      columns: {
        Row: BoardColumn
        Insert: Omit<BoardColumn, 'id' | 'created_at' | 'tasks'>
        Update: Partial<Omit<BoardColumn, 'id'>>
      }
      tasks: {
        Row: Task
        Insert: Omit<Task, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Task, 'id'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
