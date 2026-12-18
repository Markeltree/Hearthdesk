import { Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useData } from '@/store/DataProvider'
import { findById, orderBalance } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatDate } from '@/utils/format'
import StatusBadge from './StatusBadge'

/** Orders that belong to one property, agent or customer. */
const OrdersCard = ({ field, id }) => {
  const { db } = useData()
  const money = useMoney()
  const orders = db.orders.filter((o) => o[field] === id)
  return (
    <Card>
      <Card.Header>
        <Card.Title as="h5">Orders</Card.Title>
      </Card.Header>
      {orders.length ? (
        <div className="table-responsive">
          <table className="table align-middle text-nowrap mb-0">
            <thead className="bg-light-subtle">
              <tr>
                <th>Order</th>
                <th>{field === 'propertyId' ? 'Customer' : 'Property'}</th>
                <th>Date</th>
                <th className="text-end">Amount</th>
                <th className="text-end">Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link to={`/orders?q=${o.number}`}>{o.number}</Link>
                  </td>
                  <td>{field === 'propertyId' ? findById(db.customers, o.customerId).name : findById(db.properties, o.propertyId).name}</td>
                  <td>{formatDate(o.date)}</td>
                  <td className="text-end">{money(o.amount)}</td>
                  <td className="text-end">{o.status === 'Cancelled' ? '—' : money(orderBalance(db, o))}</td>
                  <td>
                    <StatusBadge value={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Card.Body className="text-muted">No orders yet.</Card.Body>
      )}
    </Card>
  )
}
export default OrdersCard
