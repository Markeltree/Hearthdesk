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
import { formatDate } from '@/utils/format'
import { PEOPLE } from './config'

const PersonDetailsPage = ({ collection }) => {
  const { id } = useParams()
  const { db } = useData()
  const money = useMoney()
  const navigate = useNavigate()
  const config = PEOPLE[collection]
  const person = findById(db[collection], id)
  if (!person) return <NotFound what={config.one} back={`/${collection}`} />
  const isAgent = collection === 'agents'
  const listings = isAgent ? db.properties.filter((p) => p.agentId === id) : []
  const notes = person[config.notesKey]

  return (
    <>
      <PageHeader title={person.name} back={`/${collection}`}>
        <Link to={`/${collection}/${id}/edit`} className="btn btn-soft-primary">
          <Icon name="ri:pencil-line" /> Edit
        </Link>
        <DeleteButton
          collection={collection}
          id={id}
          name={person.name}
          label="Delete"
          onDeleted={() => navigate(`/${collection}`, { replace: true })}
        />
      </PageHeader>
      <Row>
        <Col xl={4}>
          <Card>
            <Card.Body>
              <div className="text-center mb-4">
                <div className="d-flex justify-content-center mb-3">
                  <Avatar image={person.image} name={person.name} size={96} />
                </div>
                <StatusBadge value={person.status} />
              </div>
              <DetailList
                items={[
                  [
                    'Email',
                    <a key="email" href={`mailto:${person.email}`}>
                      {person.email}
                    </a>,
                  ],
                  [
                    'Phone',
                    <a key="phone" href={`tel:${person.phone.replace(/[^\d+]/g, '')}`}>
                      {person.phone}
                    </a>,
                  ],
                  ['City', person.city],
                  ...(isAgent
                    ? [['Experience', `${person.experience} yr`]]
                    : [
                        ['Looking for', person.interest],
                        ['Budget', money(person.budget)],
                      ]),
                  ['Added', formatDate(person.createdAt)],
                ]}
              />
            </Card.Body>
          </Card>
        </Col>
        <Col xl={8}>
          <Card>
            <Card.Header>
              <Card.Title as="h5">{isAgent ? 'About' : 'Notes'}</Card.Title>
            </Card.Header>
            <Card.Body className={notes ? 'pre-line' : 'text-muted'}>{notes || 'Nothing written yet.'}</Card.Body>
          </Card>
          <OrdersCard field={config.orderField} id={id} />
          {isAgent && (
            <Card>
              <Card.Header>
                <Card.Title as="h5">Listings</Card.Title>
              </Card.Header>
              <ul className="list-group list-group-flush">
                {listings.map((p) => (
                  <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <Link to={`/properties/${p.id}`}>{p.name}</Link>
                    <StatusBadge value={p.status} />
                  </li>
                ))}
                {!listings.length && <li className="list-group-item text-muted">No listings assigned.</li>}
              </ul>
            </Card>
          )}
        </Col>
      </Row>
    </>
  )
}
export default PersonDetailsPage
