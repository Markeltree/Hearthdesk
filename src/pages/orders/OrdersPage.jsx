import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link, useSearchParams } from 'react-router-dom'
import DataTable from '@/components/ui/DataTable'
import DeleteButton from '@/components/ui/DeleteButton'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { LISTING_TYPES, ORDER_STATUSES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById, orderBalance } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatDate } from '@/utils/format'
import OrderModal from './OrderModal'
import PaymentModal from './PaymentModal'

const FILTERS = [
  { key: 'status', label: 'Status', options: ORDER_STATUSES, value: (o) => o.status },
  { key: 'type', label: 'Type', options: LISTING_TYPES, value: (o) => o.type },
]

const OrdersPage = () => {
  const { db } = useData()
  const money = useMoney()
  const [params, setParams] = useSearchParams()
  const [modal, setModal] = useState(null)
  const newFor = params.get('new')

  const property = (o) => findById(db.properties, o.propertyId)
  const customer = (o) => findById(db.customers, o.customerId)
  const agent = (o) => findById(db.agents, o.agentId)
  const balance = (o) => (o.status === 'Cancelled' ? 0 : orderBalance(db, o))
  const columns = [
    { key: 'number', label: 'Order', value: (o) => o.number, render: (o) => <span className="fw-medium">{o.number}</span> },
    { key: 'date', label: 'Date', value: (o) => o.date, render: (o) => formatDate(o.date) },
    {
      key: 'property',
      label: 'Property',
      value: (o) => property(o).name,
      render: (o) => <Link to={`/properties/${o.propertyId}`}>{property(o).name}</Link>,
    },
    {
      key: 'customer',
      label: 'Customer',
      value: (o) => customer(o).name,
      render: (o) => <Link to={`/customers/${o.customerId}`}>{customer(o).name}</Link>,
    },
    { key: 'agent', label: 'Agent', value: (o) => agent(o).name },
    { key: 'type', label: 'Type', value: (o) => o.type },
    { key: 'amount', label: 'Amount', value: (o) => o.amount, render: (o) => money(o.amount), className: 'text-end' },
    { key: 'balance', label: 'Balance', value: balance, render: (o) => money(balance(o)), className: 'text-end' },
    { key: 'status', label: 'Status', value: (o) => o.status, render: (o) => <StatusBadge value={o.status} /> },
  ]
  const closeNew = () => setParams((p) => (p.delete('new'), p), { replace: true })

  return (
    <>
      <PageHeader title="Orders">
        <Button onClick={() => setModal({ kind: 'order' })}>
          <Icon name="ri:add-line" /> New order
        </Button>
      </PageHeader>
      <DataTable
        name="orders"
        rows={db.orders}
        columns={columns}
        filters={FILTERS}
        searchText={(o) => `${o.number} ${property(o).name} ${customer(o).name} ${agent(o).name}`}
        empty="No orders yet. Create one when a customer commits to a property."
        actions={(o) => (
          <>
            <Button
              variant="soft-success"
              size="sm"
              title="Record payment"
              aria-label={`Record payment for ${o.number}`}
              disabled={balance(o) <= 0}
              onClick={() => setModal({ kind: 'payment', orderId: o.id })}>
              <Icon name="ri:wallet-3-line" />
            </Button>
            <Button
              variant="soft-primary"
              size="sm"
              title="Edit"
              aria-label={`Edit ${o.number}`}
              onClick={() => setModal({ kind: 'order', order: o })}>
              <Icon name="ri:pencil-line" />
            </Button>
            <DeleteButton collection="orders" id={o.id} name={o.number} />
          </>
        )}
      />
      {newFor && <OrderModal propertyId={newFor} onClose={closeNew} />}
      {modal?.kind === 'order' && <OrderModal order={modal.order} onClose={() => setModal(null)} />}
      {modal?.kind === 'payment' && <PaymentModal orderId={modal.orderId} onClose={() => setModal(null)} />}
    </>
  )
}
export default OrdersPage
