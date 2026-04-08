// Shared iCal parsing utilities used by multiple edge functions
export interface ICalEvent {
  summary: string
  start: Date
  end: Date
  uid: string
}

export function parseICalFeed(icalText: string): ICalEvent[] {
  const events: ICalEvent[] = []
  const lines = icalText.replace(/\r\n/g, '\n').split('\n')
  let current: Partial<ICalEvent> | null = null

  for (const raw of lines) {
    const line = raw.trim()
    if (line === 'BEGIN:VEVENT') { current = {} }
    else if (line === 'END:VEVENT' && current) {
      if (current.start && current.end) events.push(current as ICalEvent)
      current = null
    } else if (current) {
      const [key, ...rest] = line.split(':')
      const value = rest.join(':')
      if (key.startsWith('DTSTART')) current.start = parseICalDate(value)
      else if (key.startsWith('DTEND')) current.end = parseICalDate(value)
      else if (key === 'SUMMARY') current.summary = unescape(value)
      else if (key === 'UID') current.uid = value
    }
  }
  return events
}

function parseICalDate(v: string): Date {
  const clean = v.replace(/[^0-9T]/g, '')
  if (clean.length === 8) return new Date(Number(clean.slice(0,4)), Number(clean.slice(4,6))-1, Number(clean.slice(6,8)))
  return new Date(clean.replace('T',''))
}

function unescape(s: string): string {
  return s.replace(/\\n/g,'\n').replace(/\\,/g,',')
}

export function eventsToBookings(events: ICalEvent[], userId: string, channelId: string) {
  return events.map(e => ({
    user_id: userId, channel_id: channelId, source: 'airbnb',
    external_id: e.uid, guest_name: e.summary || 'Airbnb Guest',
    guest_email: null, guest_phone: null, guest_count: 1,
    check_in: e.start.toISOString().split('T')[0],
    check_out: e.end.toISOString().split('T')[0],
    check_in_type: 'self', special_requests: null,
    revenue: 0, status: 'upcoming', synced_at: new Date().toISOString(),
  }))
}
