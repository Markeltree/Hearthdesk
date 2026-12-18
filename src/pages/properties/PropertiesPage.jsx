import { Col } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import DataTable from '@/components/ui/DataTable'
import DeleteButton from '@/components/ui/DeleteButton'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { LISTING_TYPES, PROPERTY_STATUSES, PROPERTY_TYPES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatNumber } from '@/utils/format'
import PropertyCard from './PropertyCard'
import PropertyPhoto from './PropertyPhoto'

const FILTERS = [
  { key: 'status', label: 'Status', options: PROPERTY_STATUSES, value: (p) => p.status },
  { key: 'listing', label: 'Listing', options: LISTING_TYPES, value: (p) => p.listing },
  { key: 'type', label: 'Type', options: PROPERTY_TYPES, value: (p) => p.type },
]

const PropertiesPage = () => {
  const { db } = useData()
  const money = useMoney()
  const columns = [
    {
      key: 'name',
      label: 'Property',
      value: (p) => p.name,
      render: (p) => (
        <Link to={`/properties/${p.id}`} className="d-flex align-items-center gap-2 text-body fw-medium">
          <PropertyPhoto property={p} className="property-thumb rounded" />
          {p.name}
        </Link>
      ),
    },
    { key: 'address', label: 'Address', value: (p) => p.address, csvOnly: true },
    { key: 'city', label: 'City', value: (p) => p.city },
    { key: 'type', label: 'Type', value: (p) => p.type },
    { key: 'listing', label: 'Listing', value: (p) => p.listing },
    { key: 'beds', label: 'Beds', value: (p) => p.beds },
    { key: 'baths', label: 'Baths', value: (p) => p.baths, csvOnly: true },
    { key: 'area', label: 'Area (sq ft)', value: (p) => p.area, render: (p) => formatNumber(p.area) },
    { key: 'price', label: 'Price', value: (p) => p.price, render: (p) => money(p.price), className: 'text-end' },
    { key: 'agent', label: 'Agent', value: (p) => findById(db.agents, p.agentId)?.name ?? '', csvOnly: true },
    { key: 'status', label: 'Status', value: (p) => p.status, render: (p) => <StatusBadge value={p.status} /> },
  ]
  return (
    <>
      <PageHeader title="Properties">
        <Link to="/properties/new" className="btn btn-primary">
          <Icon name="ri:add-line" /> Add property
        </Link>
      </PageHeader>
      <DataTable
        name="properties"
        rows={db.properties}
        columns={columns}
        filters={FILTERS}
        searchText={(p) => `${p.name} ${p.address} ${p.city} ${p.type} ${p.features.join(' ')}`}
        empty="No properties yet. Add your first one to get started."
        renderCard={(p) => (
          <Col key={p.id}>
            <PropertyCard property={p} />
          </Col>
        )}
        actions={(p) => (
          <>
            <Link to={`/properties/${p.id}/edit`} className="btn btn-sm btn-soft-primary" aria-label={`Edit ${p.name}`} title="Edit">
              <Icon name="ri:pencil-line" />
            </Link>
            <DeleteButton collection="properties" id={p.id} name={p.name} />
          </>
        )}
      />
    </>
  )
}
export default PropertiesPage
