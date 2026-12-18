import { Container, Dropdown } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import Avatar from '@/components/ui/Avatar'
import Icon from '@/components/ui/Icon'
import GlobalSearch from './GlobalSearch'
import Notifications from './Notifications'
import { useTheme } from './ThemeProvider'

const Topbar = () => {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme, toggleMenu } = useTheme()
  return (
    <header>
      <div className="topbar">
        <Container fluid>
          <div className="navbar-header">
            <div className="d-flex align-items-center gap-2 flex-grow-1">
              <div className="topbar-item">
                <button type="button" className="topbar-button" onClick={toggleMenu} aria-label="Toggle menu">
                  <Icon name="ri:menu-2-line" size={24} />
                </button>
              </div>
              <GlobalSearch />
            </div>
            <div className="d-flex align-items-center gap-1">
              <div className="topbar-item">
                <button
                  type="button"
                  className="topbar-button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
                  <Icon name={theme === 'dark' ? 'ri:sun-line' : 'ri:moon-line'} size={22} />
                </button>
              </div>
              <Notifications />
              <Dropdown className="topbar-item" align="end">
                <Dropdown.Toggle as="button" type="button" className="topbar-button content-none" aria-label="Account menu">
                  <Avatar image={user.image} name={user.name} size={34} />
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    <div className="fw-semibold text-body">{user.name}</div>
                    {user.email}
                  </Dropdown.Header>
                  <Dropdown.Item as={Link} to="/settings">
                    <Icon name="ri:settings-4-line" className="me-2" />
                    Settings
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item as="button" type="button" onClick={signOut}>
                    <Icon name="ri:logout-box-r-line" className="me-2" />
                    Sign out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </Container>
      </div>
    </header>
  )
}
export default Topbar
