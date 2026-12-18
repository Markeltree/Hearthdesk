import { Dropdown } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import { useData } from '@/store/DataProvider'
import { today } from '@/utils/format'

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

const getTasks = (db) => {
  const count = (list, status) => list.filter((item) => item.status === status).length
  const eventsToday = db.events.filter((e) => e.start.startsWith(today())).length
  return [
    {
      count: count(db.orders, 'Pending'),
      label: (n) => `${plural(n, 'order')} to confirm`,
      to: '/orders?status=Pending',
      icon: 'ri:home-office-line',
    },
    {
      count: count(db.transactions, 'Pending'),
      label: (n) => `${plural(n, 'payment')} pending`,
      to: '/transactions?status=Pending',
      icon: 'ri:wallet-3-line',
    },
    {
      count: count(db.reviews, 'Pending'),
      label: (n) => `${plural(n, 'review')} to check`,
      to: '/reviews?status=Pending',
      icon: 'ri:chat-quote-line',
    },
    { count: eventsToday, label: (n) => `${plural(n, 'event')} today`, to: '/calendar', icon: 'ri:calendar-line' },
  ].filter((task) => task.count > 0)
}

const Notifications = () => {
  const { db } = useData()
  const tasks = getTasks(db)
  return (
    <Dropdown className="topbar-item" align="end">
      <Dropdown.Toggle as="button" type="button" className="topbar-button content-none" aria-label={`${tasks.length} things need attention`}>
        <Icon name="ri:notification-3-line" size={22} />
        {tasks.length > 0 && (
          <span className="position-absolute topbar-badge fs-10 translate-middle badge bg-danger rounded-pill">{tasks.length}</span>
        )}
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Header>Needs attention</Dropdown.Header>
        {tasks.map((task) => (
          <Dropdown.Item key={task.to} as={Link} to={task.to}>
            <Icon name={task.icon} className="me-2 text-primary" />
            {task.label(task.count)}
          </Dropdown.Item>
        ))}
        {!tasks.length && <div className="px-3 pb-2 text-muted">You are all caught up.</div>}
      </Dropdown.Menu>
    </Dropdown>
  )
}
export default Notifications
