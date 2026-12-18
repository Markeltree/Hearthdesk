import { Button, Card, Col, Row } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import NotFound from '@/components/ui/NotFound'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import { useData } from '@/store/DataProvider'
import { findById, orderBalance } from '@/store/db'
import useMoney from '@/store/useMoney'
import { formatDate } from '@/utils/format'

const InvoicePage = () => {
  const { id } = useParams()
  const { db } = useData()
  const money = useMoney()
  const payment = findById(db.transactions, id)
  if (!payment) return <NotFound what="invoice" back="/transactions" />
  const order = findById(db.orders, payment.orderId)
  const customer = findById(db.customers, order.customerId)
  const property = findById(db.properties, order.propertyId)
  return (
    <>
      <PageHeader title={payment.number} back="/transactions">
        <Button onClick={() => window.print()}>
          <Icon name="ri:printer-line" /> Print
        </Button>
      </PageHeader>
      <Card className="mx-auto invoice">
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between mb-4">
            <div>
              <h2 className="h4 mb-1">{db.settings.company}</h2>
              <div className="text-muted">Invoice {payment.number}</div>
            </div>
            <div className="text-end">
              <StatusBadge value={payment.status} />
              <div className="text-muted mt-1">{formatDate(payment.date)}</div>
            </div>
          </div>
          <Row className="mb-4">
            <Col xs={6}>
              <div className="text-muted">Billed to</div>
              <div className="fw-medium">{customer.name}</div>
              <div>{customer.email}</div>
              <div>{customer.phone}</div>
            </Col>
            <Col xs={6}>
              <div className="text-muted">Property</div>
              <div className="fw-medium">{property.name}</div>
              <div>
                {property.address}, {property.city}
              </div>
            </Col>
          </Row>
          <table className="table">
            <thead>
              <tr>
                <th>Description</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  Payment for {order.type.toLowerCase()} order {order.number} by {payment.method.toLowerCase()}
                </td>
                <td className="text-end fw-semibold">{money(payment.amount)}</td>
              </tr>
            </tbody>
          </table>
          <div className="text-end text-muted">
            <div>Order total {money(order.amount)}</div>
            {order.status !== 'Cancelled' && <div>Balance due on order {money(orderBalance(db, order))}</div>}
          </div>
          {payment.notes && <p className="mt-4 mb-0 pre-line">{payment.notes}</p>}
        </Card.Body>
      </Card>
    </>
  )
}
export default InvoicePage
