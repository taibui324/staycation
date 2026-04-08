import type { Booking } from '@/types'

interface ICalEvent {
  summary: string
  start: Date
  end: Date
  uid: string
}

/** Parse a raw iCal string and return VEVENT blocks as structured objects. */
export function parseICalFeed(icalText: string): ICalEvent[] {
  const events: ICalEvent[] = []
  const lines = icalText.replace(/\r\n/g, '\n').split('\n')
  let currentEvent: Partial<ICalEvent> | null = null

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line === 'BEGIN:VEVENT') {
      currentEvent = {}
    } else if (line === 'END:VEVENT' && currentEvent) {
      if (currentEvent.start && currentEvent.end) {
        events.push(currentEvent as ICalEvent)
      }
      currentEvent = null
    } else if (currentEvent) {
      // Handle folded lines (line starts with space/tab = continuation)
      const [key, ...valueParts] = line.split(':')
      const value = valueParts.join(':')
      if (key === 'DTSTART' || key === 'DTSTART;VALUE=DATE') {
        currentEvent.start = parseICalDate(value)
      } else if (key === 'DTEND' || key === 'DTEND;VALUE=DATE') {
        currentEvent.end = parseICalDate(value)
      } else if (key === 'SUMMARY') {
        currentEvent.summary = unescapeICal(value)
      } else if (key === 'UID') {
        currentEvent.uid = value
      }
    }
  }
  return events
}

function parseICalDate(value: string): Date {
  // VALUE=DATE is YYYYMMDD (all-day event), VALUE=DATETIME is YYYYMMDTHHMMSSZ
  const cleaned = value.replace(/[^0-9TZW]/g, '')
  if (cleaned.length === 8) {
    // All-day event
    return new Date(
      Number(cleaned.slice(0, 4)),
      Number(cleaned.slice(4, 6)) - 1,
      Number(cleaned.slice(6, 8))
    )
  }
  // DATETIME: 20231015T120000Z
  return new Date(cleaned.replace('T', '').replace('Z', 'Z'))
}

function unescapeICal(text: string): string {
  return text.replace(/\\n/g, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';')
}

/** Convert iCal events to booking records for a user. */
export function eventsToBookings(
  events: ICalEvent[],
  userId: string,
  channelId: string
): Omit<Booking, 'id' | 'created_at'>[] {
  return events.map(event => ({
    user_id:    userId,
    channel_id: channelId,
    source:     'airbnb',
    external_id: event.uid,
    guest_name: event.summary || 'Airbnb Guest',
    guest_email: null,
    guest_phone: null,
    guest_count: 1,
    check_in:  formatDate(event.start),
    check_out: formatDate(event.end),
    check_in_type: 'self',
    special_requests: null,
    revenue: 0,
    status:   'upcoming',
    synced_at: new Date().toISOString(),
  }))
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0]
}
