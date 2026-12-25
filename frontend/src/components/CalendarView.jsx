import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const STATUS_COLORS = {
  Pending: 'bg-amber-400',
  Accepted: 'bg-green-500',
  Rejected: 'bg-red-500',
  Completed: 'bg-blue-500',
  Cancelled: 'bg-stone-400',
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// Visual month calendar built from REAL booking records.
// No fake events - a booking appears on every day between startDate and endDate.
function CalendarView({ bookings }) {
  const today = useMemo(() => new Date(), []) // stable per mount - lint purity fix
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [selectedDay, setSelectedDay] = useState(null)

  const { year, month } = view

  // Index bookings by each day they cover (inclusive ranges)
  const bookingsByDay = useMemo(() => {
    const map = new Map()
    bookings.forEach((b) => {
      const start = new Date(b.startDate)
      const end = new Date(b.endDate)
      if (isNaN(start) || isNaN(end)) return
      const cursor = new Date(start)
      // Guard against pathological ranges
      while (cursor <= end && cursor <= new Date(year, month + 1, 0)) {
        const key = cursor.toDateString()
        if (!map.has(key)) map.set(key, [])
        map.get(key).push(b)
        cursor.setDate(cursor.getDate() + 1)
      }
    })
    return map
  }, [bookings, year, month])

  // Build the day grid for this month
  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const arr = []
    for (let i = 0; i < firstDay; i++) arr.push(null)
    for (let d = 1; d <= daysInMonth; d++) arr.push(d)
    return arr
  }, [year, month])

  const shiftMonth = (delta) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
    setSelectedDay(null)
  }

  const dayBookings = selectedDay ? bookingsByDay.get(selectedDay) || [] : []
  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear()

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      {/* Month nav */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-green-950">
          {MONTHS[month]} {year}
        </h3>
        <div className="flex gap-1">
          <button
            onClick={() => shiftMonth(-1)}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => shiftMonth(1)}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-medium text-stone-500">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <span key={status} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${color}`} /> {status}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-4 grid grid-cols-7 gap-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="py-1 text-center text-[11px] font-bold uppercase tracking-wide text-stone-400">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} className="min-h-[52px]" />
          const date = new Date(year, month, day)
          const key = date.toDateString()
          const dayItems = bookingsByDay.get(key) || []
          const selected = selectedDay === key
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(selected ? null : key)}
              className={`flex min-h-[52px] flex-col items-start rounded-lg p-1 text-left transition-colors ${
                isToday(day) ? 'ring-2 ring-green-600' : ''
              } ${selected ? 'bg-green-50' : 'hover:bg-stone-50'}`}
            >
              <span className={`text-xs font-semibold ${isToday(day) ? 'text-green-700' : 'text-stone-600'}`}>
                {day}
              </span>
              <div className="mt-0.5 flex flex-wrap gap-0.5">
                {dayItems.slice(0, 3).map((b) => (
                  <span
                    key={b._id}
                    title={`${b.bookingType}: ${b.status}`}
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[b.status] || 'bg-stone-400'}`}
                  />
                ))}
                {dayItems.length > 3 && (
                  <span className="text-[9px] font-bold text-stone-400">+{dayItems.length - 3}</span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected day bookings */}
      {selectedDay && (
        <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-sm font-bold text-green-950">
            {new Date(selectedDay).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          {dayBookings.length === 0 ? (
            <p className="mt-2 text-sm text-stone-500">No bookings on this day.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {dayBookings.map((b) => (
                <li key={b._id} className="flex items-center gap-2 text-sm">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_COLORS[b.status]}`} />
                  <span className="font-medium text-stone-700">
                    {b.bookingType === 'equipment' ? b.equipment?.equipmentName : b.labour?.fullName}
                  </span>
                  <span className="text-xs text-stone-400">({b.status})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default CalendarView
