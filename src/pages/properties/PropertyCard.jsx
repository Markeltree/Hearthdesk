import { Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import StatusBadge from '@/components/ui/StatusBadge'
import useMoney from '@/store/useMoney'
import { formatNumber } from '@/utils/format'
import PropertyPhoto from './PropertyPhoto'

const PropertyCard = ({ property }) => {
  const money = useMoney()
  return (
    <Card className="overflow-hidden h-100 border mb-0">
      <Link to={`/properties/${property.id}`} className="position-relative d-block" tabIndex={-1} aria-hidden>
        <PropertyPhoto property={property} className="property-cover" />
        <span className="position-absolute top-0 end-0 p-2">
          <StatusBadge value={property.status} solid />
        </span>
      </Link>
      <Card.Body>
        <Link to={`/properties/${property.id}`} className="text-body fw-medium fs-16 d-block text-truncate">
          {property.name}
        </Link>
        <p className="text-muted text-truncate mb-2">
          {property.address}, {property.city}
        </p>
        <div className="d-flex flex-wrap gap-3 text-muted">
          <span>
            <Icon name="ri:hotel-bed-line" /> {property.beds} bed
          </span>
          <span>
            <Icon name="ri:drop-line" /> {property.baths} bath
          </span>
          <span>
            <Icon name="ri:ruler-line" /> {formatNumber(property.area)} sq ft
          </span>
        </div>
      </Card.Body>
      <Card.Footer className="bg-light-subtle border-top d-flex justify-content-between align-items-center">
        <span className="fw-semibold fs-16">
          {money(property.price)}
          {property.listing === 'Rent' && <span className="text-muted fw-normal fs-13"> / year</span>}
        </span>
        <span className="text-muted">{property.type}</span>
      </Card.Footer>
    </Card>
  )
}
export default PropertyCard
