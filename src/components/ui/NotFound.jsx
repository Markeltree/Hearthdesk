import { Link } from 'react-router-dom'
import PageHeader from './PageHeader'

const NotFound = ({ what = 'page', back = '/' }) => (
  <>
    <PageHeader title="Not found" />
    <div className="text-center py-5">
      <h4>This {what} does not exist</h4>
      <p className="text-muted">It may have been deleted, or the link is wrong.</p>
      <Link to={back} className="btn btn-primary">
        Go back
      </Link>
    </div>
  </>
)
export default NotFound
