import { Card, Col, Row } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import DeleteButton from '@/components/ui/DeleteButton'
import DetailList from '@/components/ui/DetailList'
import Icon from '@/components/ui/Icon'
import NotFound from '@/components/ui/NotFound'
import OrdersCard from '@/components/ui/OrdersCard'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatDate, formatNumber } from '@/utils/format'
import PropertyPhoto from './PropertyPhoto'

const PropertyDetailsPage = () => {
  const { id } = useParams()
  const { db } = useData()
  const money = useMoney()
  const navigate = useNavigate()
  const property = findById(db.properties, id)
  if (!property) return <NotFound what="property" back="/properties" />
  const agent = findById(db.agents, property.agentId)
  const reviews = db.reviews.filter((r) => r.propertyId === id && r.status === 'Published')

  return (
    <>
      <PageHeader title={property.name} back="/properties">
        {property.status === 'Available' && (
          <Link to={`/orders?new=${id}`} className="btn btn-primary">
            <Icon name="ri:add-line" /> Create order
          </Link>
        )}
        <Link to={`/properties/${id}/edit`} className="btn btn-soft-primary">
          <Icon name="ri:pencil-line" /> Edit
        </Link>
        <DeleteButton
          collection="properties"
          id={id}
          name={property.name}
          label="Delete"
          onDeleted={() => navigate('/properties', { replace: true })}
        />
      </PageHeader>
      <Row>
        <Col xl={8}>
          <Card className="overflow-hidden">
            <PropertyPhoto property={property} className="property-hero" />
            <Card.Body>
              <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                <div>
                  <div className="fs-24 fw-semibold">
                    {money(property.price)}
                    {property.listing === 'Rent' && <span className="fs-15 fw-normal text-muted"> / year</span>}
                  </div>
                  <div className="text-muted">
                    {property.address}, {property.city}
                  </div>
                </div>
                <div>
                  <StatusBadge value={property.status} />
                </div>
              </div>
              <p className="pre-line">{property.description || 'No description yet.'}</p>
              <div className="d-flex flex-wrap gap-2">
                {property.features.map((feature) => (
                  <span key={feature} className="badge bg-light text-body fs-13 fw-normal">
                    {feature}
                  </span>
                ))}
              </div>
            </Card.Body>
          </Card>
          <OrdersCard field="propertyId" id={id} />
        </Col>
        <Col xl={4}>
          <Card>
            <Card.Body>
              <DetailList
                items={[
                  ['Type', property.type],
                  ['Listed for', property.listing],
                  ['Bedrooms', String(property.beds)],
                  ['Bathrooms', String(property.baths)],
                  ['Area', `${formatNumber(property.area)} sq ft`],
                  ['Added', formatDate(property.createdAt)],
                ]}
              />
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title as="h5">Agent</Card.Title>
            </Card.Header>
            <Card.Body>
              {agent ? (
                <div className="d-flex align-items-center gap-3">
                  <Avatar image={agent.image} name={agent.name} size={48} />
                  <div className="text-truncate">
                    <Link to={`/agents/${agent.id}`} className="fw-medium">
                      {agent.name}
                    </Link>
                    <div className="text-muted text-truncate">{agent.phone}</div>
                  </div>
                </div>
              ) : (
                <span className="text-muted">No agent assigned.</span>
              )}
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title as="h5">Published reviews</Card.Title>
            </Card.Header>
            <Card.Body>
              {reviews.map((r) => (
                <div key={r.id} className="mb-3">
                  <div className="fw-medium">
                    {r.rating}/5 · {r.title}
                  </div>
                  <div className="text-muted">{r.comment}</div>
                </div>
              ))}
              {!reviews.length && <span className="text-muted">No published reviews.</span>}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  )
}
export default PropertyDetailsPage
