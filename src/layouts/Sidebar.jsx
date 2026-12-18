import { Link, NavLink } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import Logo from '@/components/ui/Logo'
import { useTheme } from './ThemeProvider'

const GROUPS = [
  [
    'Overview',
    [
      ['/', 'Dashboard', 'ri:dashboard-2-line'],
      ['/calendar', 'Calendar', 'ri:calendar-line'],
    ],
  ],
  [
    'Records',
    [
      ['/properties', 'Properties', 'ri:community-line'],
      ['/agents', 'Agents', 'ri:group-line'],
      ['/customers', 'Customers', 'ri:contacts-book-3-line'],
    ],
  ],
  [
    'Business',
    [
      ['/orders', 'Orders', 'ri:home-office-line'],
      ['/transactions', 'Transactions', 'ri:arrow-left-right-line'],
      ['/reviews', 'Reviews', 'ri:chat-quote-line'],
    ],
  ],
  ['Account', [['/settings', 'Settings', 'ri:settings-4-line']]],
]

const Sidebar = () => {
  const { closeDrawer } = useTheme()
  return (
    <div className="main-nav">
      <Link to="/" className="logo-box d-block" onClick={closeDrawer}>
        <Logo />
      </Link>
      <nav className="scrollbar overflow-auto" aria-label="Main">
        <ul className="navbar-nav">
          {GROUPS.map(([title, links]) => [
            <li key={title} className="menu-title">
              {title}
            </li>,
            ...links.map(([to, label, icon]) => (
              <li key={to} className="nav-item">
                <NavLink to={to} end={to === '/'} className="nav-link" onClick={closeDrawer} title={label}>
                  <span className="nav-icon">
                    <Icon name={icon} size={20} />
                  </span>
                  <span className="nav-text">{label}</span>
                </NavLink>
              </li>
            )),
          ])}
        </ul>
      </nav>
    </div>
  )
}
export default Sidebar
