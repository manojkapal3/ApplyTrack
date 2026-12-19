import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { applicationStatuses } from '../constants/applicationStatuses.js'

const statusColors = {
  Applied: '#92745b',
  Assessment: '#c69a56',
  Interview: '#c092ad',
  Offer: '#66806c',
  Rejected: '#a76f6d',
}
const chartToday = new Date()

function parseLocalDate(value) {
  if (!value) return null
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? null : date
}

function getWeekStart(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  return start
}

function InsightsCharts({ applications, isLoading }) {
  const statusData = useMemo(() => applicationStatuses.map((status) => ({
    status,
    count: applications.filter((application) => application.status === status).length,
    color: statusColors[status],
  })), [applications])

  const weeklyData = useMemo(() => {
    const firstWeek = getWeekStart(chartToday)
    firstWeek.setDate(firstWeek.getDate() - 7 * 7)
    const weeks = Array.from({ length: 8 }, (_, index) => {
      const start = new Date(firstWeek)
      start.setDate(firstWeek.getDate() + index * 7)
      const end = new Date(start)
      end.setDate(start.getDate() + 7)
      return {
        start,
        end,
        week: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(start),
        applications: 0,
      }
    })

    applications.forEach((application) => {
      const appliedAt = parseLocalDate(application.appliedAt)
      if (!appliedAt) return
      const week = weeks.find(({ start, end }) => appliedAt >= start && appliedAt < end)
      if (week) week.applications += 1
    })

    return weeks.map(({ week, applications: count }) => ({ week, applications: count }))
  }, [applications])

  const totalApplications = applications.length
  const chartStatuses = statusData.filter(({ count }) => count > 0)

  return (
    <section className="insights-charts" aria-label="Application charts">
      <article className="chart-card" aria-labelledby="status-chart-title">
        <div className="chart-heading">
          <div>
            <span className="eyebrow">CURRENT PIPELINE</span>
            <h2 id="status-chart-title">Applications by status</h2>
          </div>
          <span className="chart-total">{totalApplications} total</span>
        </div>
        {totalApplications === 0 ? (
          <div className="chart-empty">
            {isLoading ? 'Loading application data...' : 'Add applications to see your status breakdown.'}
          </div>
        ) : (
          <div className="status-chart-body">
            <div className="status-donut">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={chartStatuses}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartStatuses.map((entry) => <Cell key={entry.status} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value} application${value === 1 ? '' : 's'}`, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="status-chart-center" aria-hidden="true">
                <strong>{totalApplications}</strong>
                <span>Applications</span>
              </div>
            </div>
            <ul className="status-legend">
              {statusData.map(({ status, count, color }) => (
                <li key={status}>
                  <span className="status-legend-label"><span style={{ backgroundColor: color }} />{status}</span>
                  <strong>{count}</strong>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      <article className="chart-card" aria-labelledby="weekly-chart-title">
        <div className="chart-heading">
          <div>
            <span className="eyebrow">RECENT ACTIVITY</span>
            <h2 id="weekly-chart-title">Applications by week</h2>
          </div>
          <span className="chart-total">Last 8 weeks</span>
        </div>
        {isLoading ? (
          <div className="chart-empty">Loading application data...</div>
        ) : (
          <div className="weekly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#eee9e4" strokeDasharray="3 3" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#6b625b', fontSize: 10 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#6b625b', fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: '#f8f3ee' }}
                  formatter={(value) => [`${value} application${value === 1 ? '' : 's'}`, 'Applied']}
                  contentStyle={{ border: '1px solid #eee9e4', borderRadius: 8, fontSize: 11 }}
                />
                <Bar dataKey="applications" fill="#92745b" radius={[4, 4, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  )
}

export default InsightsCharts
