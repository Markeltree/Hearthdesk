import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from '@/config/brand'
import Icon from './Icon'

const PageHeader = ({ title, back, children }) => {
  useEffect(() => {
    document.title = `${title} | ${BRAND.name}`
  }, [title])
  return (
    <div className="page-title-box">
      <div className="d-flex align-items-center gap-2">
        {back && (
          <Link to={back} className="btn btn-sm btn-light" aria-label="Back">
            <Icon name="ri:arrow-left-line" />
          </Link>
        )}
        <h1 className="h4 mb-0 fw-semibold">{title}</h1>
      </div>
      <div className="d-flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
export default PageHeader
