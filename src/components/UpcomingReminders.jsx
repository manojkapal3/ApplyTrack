function parseLocalDate(value) {
  if (!value) return null
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return Number.isNaN(date.getTime()) ? null : date
}

function daysFromToday(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(date)
  due.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - today.getTime()) / 86400000)
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}

function getReminderLabel(nextStep, days) {
  const step = nextStep?.trim() || 'Follow up'
  const timing = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`
  return `${step} ${timing}`
}

function UpcomingReminders({ applications, isLoading }) {
  const reminders = applications
    .map((application) => {
      const dueDate = parseLocalDate(application.nextStepAt)
      return dueDate ? { application, dueDate, days: daysFromToday(dueDate) } : null
    })
    .filter((reminder) => reminder && reminder.days >= 0 && reminder.days <= 7)
    .sort((a, b) => a.days - b.days)

  return (
    <section className="reminders-section" aria-labelledby="reminders-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">NEXT STEPS</span>
          <h2 id="reminders-title">Upcoming reminders</h2>
        </div>
        {!isLoading && <span className="reminder-count">{reminders.length} due soon</span>}
      </div>
      {isLoading ? (
        <p className="reminders-empty">Loading reminders...</p>
      ) : reminders.length ? (
        <div className="reminder-list">
          {reminders.map(({ application, dueDate, days }) => (
            <article className={`reminder-card${days === 0 ? ' reminder-today' : ''}`} key={application.id}>
              <div className="reminder-card-copy">
                <strong>{getReminderLabel(application.nextStep, days)}</strong>
                <span>{application.company} · {application.role}</span>
              </div>
              <time dateTime={application.nextStepAt}>{formatDate(dueDate)}</time>
            </article>
          ))}
        </div>
      ) : (
        <p className="reminders-empty">No reminders due in the next 7 days. Add a next step and reminder date to an application.</p>
      )}
    </section>
  )
}

export default UpcomingReminders
