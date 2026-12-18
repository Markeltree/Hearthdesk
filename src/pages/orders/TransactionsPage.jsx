import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import DataTable from '@/components/ui/DataTable'
import DeleteButton from '@/components/ui/DeleteButton'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatDate } from '@/utils/format'
import PaymentModal from './PaymentModal'

const FILTERS = [
  { key: 'status', label: 'Status', options: PAYMENT_STATUSES, value: (t) => t.status },
  { key: 'method', label: 'Method', options: PAYMENT_METHODS, value: (t) => t.method },
]

const TransactionsPage = () => {
  const { db } = useData()
  const money = useMoney()
  const [editing, setEditing] = useState(null)
  const order = (t) => findById(db.orders, t.orderId)
  const customer = (t) => findById(db.customers, order(t).customerId)
  const property = (t) => findById(db.properties, order(t).propertyId)
  const columns = [
    { key: 'number', label: 'Invoice', value: (t) => t.number, render: (t) => <Link to={`/transactions/${t.id}`}>{t.number}</Link> },
    { key: 'date', label: 'Date', value: (t) => t.date, render: (t) => formatDate(t.date) },
    {
      key: 'order',
      label: 'Order',
      value: (t) => order(t).number,
      render: (t) => <Link to={`/orders?q=${order(t).number}`}>{order(t).number}</Link>,
    },
    { key: 'customer', label: 'Customer', value: (t) => customer(t).name },
    { key: 'property', label: 'Property', value: (t) => property(t).name },
    { key: 'method', label: 'Method', value: (t) => t.method },
    { key: 'amount', label: 'Amount', value: (t) => t.amount, render: (t) => money(t.amount), className: 'text-end' },
    { key: 'status', label: 'Status', value: (t) => t.status, render: (t) => <StatusBadge value={t.status} /> },
  ]
  return (
    <>
      <PageHeader title="Transactions">
        <Button onClick={() => setEditing({})}>
          <Icon name="ri:add-line" /> Record payment
        </Button>
      </PageHeader>
      <DataTable
        name="transactions"
        rows={db.transactions}
        columns={columns}
        filters={FILTERS}
        searchText={(t) => `${t.number} ${order(t).number} ${customer(t).name} ${property(t).name}`}
        empty="No payments recorded yet."
        actions={(t) => (
          <>
            <Button variant="soft-primary" size="sm" title="Edit" aria-label={`Edit ${t.number}`} onClick={() => setEditing({ payment: t })}>
              <Icon name="ri:pencil-line" />
            </Button>
            <DeleteButton collection="transactions" id={t.id} name={t.number} />
          </>
        )}
      />
      {editing && <PaymentModal payment={editing.payment} onClose={() => setEditing(null)} />}
    </>
  )
}
export default TransactionsPage
