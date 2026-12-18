import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import DataTable from '@/components/ui/DataTable'
import DeleteButton from '@/components/ui/DeleteButton'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { useData } from '@/store/DataProvider'
import { orderPaid } from '@/store/db'
import useMoney from '@/store/useMoney'
import { PEOPLE } from './config'

const PeoplePage = ({ collection }) => {
  const { db } = useData()
  const money = useMoney()
  const config = PEOPLE[collection]
  const collected = (person) => db.orders.filter((o) => o[config.orderField] === person.id).reduce((sum, o) => sum + orderPaid(db, o.id), 0)

  const specific =
    collection === 'agents'
      ? [
          { key: 'listings', label: 'Listings', value: (a) => db.properties.filter((p) => p.agentId === a.id).length },
          { key: 'experience', label: 'Experience', value: (a) => a.experience, render: (a) => `${a.experience} yr` },
          { key: 'collected', label: 'Collected', value: collected, render: (a) => money(collected(a)), className: 'text-end' },
        ]
      : [
          { key: 'interest', label: 'Looking for', value: (c) => c.interest },
          { key: 'budget', label: 'Budget', value: (c) => c.budget, render: (c) => money(c.budget), className: 'text-end' },
          { key: 'collected', label: 'Paid so far', value: collected, render: (c) => money(collected(c)), className: 'text-end' },
        ]
  const columns = [
    {
      key: 'name',
      label: 'Name',
      value: (p) => p.name,
      render: (p) => (
        <Link to={`/${collection}/${p.id}`} className="d-flex align-items-center gap-2 text-body fw-medium">
          <Avatar image={p.image} name={p.name} />
          {p.name}
        </Link>
      ),
    },
    { key: 'email', label: 'Email', value: (p) => p.email },
    { key: 'phone', label: 'Phone', value: (p) => p.phone, sortable: false },
    { key: 'city', label: 'City', value: (p) => p.city },
    ...specific,
    { key: 'status', label: 'Status', value: (p) => p.status, render: (p) => <StatusBadge value={p.status} /> },
  ]
  return (
    <>
      <PageHeader title={config.title}>
        <Link to={`/${collection}/new`} className="btn btn-primary">
          <Icon name="ri:add-line" /> Add {config.one}
        </Link>
      </PageHeader>
      <DataTable
        name={collection}
        rows={db[collection]}
        columns={columns}
        filters={[{ key: 'status', label: 'Status', options: config.statuses, value: (p) => p.status }]}
        searchText={(p) => `${p.name} ${p.email} ${p.phone} ${p.city}`}
        empty={`No ${collection} yet. Add your first one to get started.`}
        actions={(p) => (
          <>
            <Link to={`/${collection}/${p.id}/edit`} className="btn btn-sm btn-soft-primary" aria-label={`Edit ${p.name}`} title="Edit">
              <Icon name="ri:pencil-line" />
            </Link>
            <DeleteButton collection={collection} id={p.id} name={p.name} />
          </>
        )}
      />
    </>
  )
}
export default PeoplePage
