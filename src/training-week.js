// Use local calendar boundaries, including weeks with daylight saving changes.
export function trainingWeek(history, localDay, splitLength) {
  const today = new Date(localDay + 'T00:00:00')
  const current = (today.getDay() + 6) % 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - current)
  const days = Array(7).fill(0)
  for (const session of history) {
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(session.date) ? session.date + 'T00:00:00' : session.date)
    date.setHours(0,0,0,0)
    if (date >= monday && date <= today) days[(date.getDay()+6)%7]++
  }
  return {days,current,completed:days.reduce((a,b)=>a+b,0),goal:splitLength}
}
