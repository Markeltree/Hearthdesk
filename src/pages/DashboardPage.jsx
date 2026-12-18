import { Card, Col, Row } from 'react-bootstrap'
import Chart from 'react-apexcharts'
import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { PROPERTY_STATUSES, STATUS_COLORS } from '@/config/options'
import { useTheme } from '@/layouts/ThemeProvider'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import { monthlyIncome, overview, topAgents } from '@/store/stats'
import useMoney from '@/store/useMoney'
import { formatDate, today } from '@/utils/format'
import dayjs from 'dayjs'

const Tile = ({ label, value, icon, to }) => (
  <Col sm={6} xl={3}>
    <Card as={Link} to={to} className="text-body">
      <Card.Body className="d-flex justify-content-between align-items-center">
        <div>
          <div className="text-muted mb-1">{label}</div>
          <div className="fs-24 fw-semibold">{value}</div>
        </div>
        <span className="stat-icon bg-primary-subtle text-primary-emphasis rounded">
          <Icon name={icon} size={24} />
        </span>
      </Card.Body>
    </Card>
  </Col>
)

const IncomeChart = () => {
  const { db } = useData()
  const { theme } = useTheme()
  const money = useMoney()
  const data = monthlyIncome(db, 6)
  const dark = theme === 'dark'
  const ink = dark ? '#aab8c5' : '#5d7186'
  const options = {
    chart: { toolbar: { show: false }, fontFamily: 'inherit', background: 'transparent' },
    theme: { mode: theme },
    colors: [dark ? '#2aa198' : '#0f766e'],
    plotOptions: { bar: { columnWidth: '38%', borderRadius: 4, borderRadiusApplication: 'end' } },
    dataLabels: { enabled: false },
    grid: { borderColor: dark ? '#3a4650' : '#eaedf1' },
    xaxis: {
      categories: data.map((d) => d.label.slice(0, 3)),
      labels: { style: { colors: ink } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: ink }, formatter: (value) => money(value, { compact: true }) } },
    tooltip: { theme, x: { formatter: (_, { dataPointIndex }) => data[dataPointIndex]?.label }, y: { formatter: (value) => money(value) } },
  }
  return (
    <Card className="h-card">
      <Card.Header>
        <Card.Title as="h2" className="h5">
          Payments received, last 6 months
        </Card.Title>
      </Card.Header>
      <Card.Body>
        <div aria-hidden>
          <Chart key={theme} type="bar" height={270} options={options} series={[{ name: 'Received', data: data.map((d) => d.total) }]} />
        </div>
        <table className="visually-hidden">
          <caption>Payments received by month</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>{money(d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card.Body>
    </Card>
  )
}

const Portfolio = () => {
  const { properties } = useData().db
  return (
    <Card className="h-card">
      <Card.Header>
        <Card.Title as="h2" className="h5">
          Portfolio
        </Card.Title>
      </Card.Header>
      <Card.Body className="d-flex flex-column gap-3">
        {PROPERTY_STATUSES.map((status) => {
          const count = properties.filter((p) => p.status === status).length
          return (
            <Link key={status} to={`/properties?status=${status}`} className="text-body">
              <div className="d-flex justify-content-between mb-1">
                <span>{status}</span>
                <span className="fw-medium">
                  {count} of {properties.length}
                </span>
              </div>
              <div className="progress progress-sm">
                <div
                  className={`progress-bar bg-${STATUS_COLORS[status]}`}
                  style={{ width: `${properties.length ? (count / properties.length) * 100 : 0}%` }}
                />
              </div>
            </Link>
          )
        })}
      </Card.Body>
    </Card>
  )
}

const ListCard = ({ title, to, empty, children }) => (
  <Card className="h-card">
    <Card.Header className="d-flex justify-content-between">
      <Card.Title as="h2" className="h5">
        {title}
      </Card.Title>
      <Link to={to}>View all</Link>
    </Card.Header>
    <ul className="list-group list-group-flush">{children.length ? children : <li className="list-group-item text-muted">{empty}</li>}</ul>
  </Card>
)

const DashboardPage = () => {
  const { db } = useData()
  const money = useMoney()
  const stats = overview(db)
  const recent = [...db.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const upcoming = db.events
    .filter((e) => e.start >= today())
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 5)
  const row = 'list-group-item d-flex justify-content-between align-items-center gap-2'

  return (
    <>
      <PageHeader title="Dashboard" />
      <Row>
        <Tile label="Available properties" value={stats.available} icon="ri:community-line" to="/properties?status=Available" />
        <Tile label="Open orders" value={stats.openOrders} icon="ri:home-office-line" to="/orders" />
        <Tile label="Total received" value={money(stats.collected, { compact: true })} icon="ri:wallet-3-line" to="/transactions?status=Paid" />
        <Tile label="Still to collect" value={money(stats.outstanding, { compact: true })} icon="ri:time-line" to="/orders?sort=balance&dir=desc" />
      </Row>
      <Row>
        <Col xl={8}>
          <IncomeChart />
        </Col>
        <Col xl={4}>
          <Portfolio />
        </Col>
        <Col xl={4} md={6}>
          <ListCard title="Recent transactions" to="/transactions" empty="No payments yet.">
            {recent.map((t) => (
              <li key={t.id} className={row}>
                <div className="text-truncate">
                  <Link to={`/transactions/${t.id}`}>{findById(db.customers, findById(db.orders, t.orderId).customerId).name}</Link>
                  <div className="text-muted">{formatDate(t.date)}</div>
                </div>
                <div className="text-end">
                  <div className="fw-medium">{money(t.amount)}</div>
                  <StatusBadge value={t.status} />
                </div>
              </li>
            ))}
          </ListCard>
        </Col>
        <Col xl={4} md={6}>
          <ListCard title="Top agents" to="/agents" empty="No completed orders yet.">
            {topAgents(db, 5).map(({ agent, deals, value }) => (
              <li key={agent.id} className={row}>
                <Link to={`/agents/${agent.id}`} className="d-flex align-items-center gap-2 text-truncate">
                  <Avatar image={agent.image} name={agent.name} />
                  {agent.name}
                </Link>
                <div className="text-end">
                  <div className="fw-medium">{money(value)}</div>
                  <span className="text-muted">{deals} completed</span>
                </div>
              </li>
            ))}
          </ListCard>
        </Col>
        <Col xl={4}>
          <ListCard title="Coming up" to="/calendar" empty="Nothing scheduled.">
            {upcoming.map((e) => (
              <li key={e.id} className={row}>
                <span>{e.title}</span>
                <span className="text-muted text-nowrap">{dayjs(e.start).format('D MMM, HH:mm')}</span>
              </li>
            ))}
          </ListCard>
        </Col>
      </Row>
    </>
  )
}
export default DashboardPage
