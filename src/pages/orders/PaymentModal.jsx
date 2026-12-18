import { Col, Row } from 'react-bootstrap'
import Field from '@/components/ui/Field'
import FormModal from '@/components/ui/FormModal'
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById, orderBalance } from '@/store/db'
import useMoney from '@/store/useMoney'
import { today } from '@/utils/format'
import { date, money, text, yup } from '@/utils/schema'

const schema = yup.object({
  orderId: yup.string().required('Choose an order'),
  amount: money('Amount'),
  date: date('Date'),
  method: yup.string().required(),
  status: yup.string().required(),
  notes: text('Notes', 1000),
})

const PaymentModal = ({ payment, orderId = '', onClose }) => {
  const { db, saveRecord } = useData()
  const format = useMoney()
  const orders = db.orders.filter((o) => o.id === payment?.orderId || o.id === orderId || (o.status !== 'Cancelled' && orderBalance(db, o) > 0))
  const describe = (o) => `${o.number} · ${findById(db.properties, o.propertyId).name} · ${format(orderBalance(db, o))} due`
  return (
    <FormModal
      title={payment ? `Edit ${payment.number}` : 'Record payment'}
      schema={schema}
      defaults={payment ?? { orderId, amount: '', date: today(), method: 'Bank transfer', status: 'Paid', notes: '' }}
      success="Payment saved"
      onClose={onClose}
      onSave={(values) => saveRecord('transactions', { ...values, id: payment?.id })}>
      {(form) => (
        <>
          <Field
            form={form}
            name="orderId"
            label="Order"
            placeholder="Choose an order"
            options={orders.map((o) => ({ value: o.id, label: describe(o) }))}
          />
          <Row>
            <Col sm={6}>
              <Field form={form} name="amount" type="number" label={`Amount (${db.settings.currency})`} />
            </Col>
            <Col sm={6}>
              <Field form={form} name="date" type="date" label="Date" />
            </Col>
            <Col sm={6}>
              <Field form={form} name="method" label="Method" options={PAYMENT_METHODS} />
            </Col>
            <Col sm={6}>
              <Field form={form} name="status" label="Status" options={PAYMENT_STATUSES} />
            </Col>
          </Row>
          <Field form={form} name="notes" type="textarea" label="Notes" className="mb-0" />
        </>
      )}
    </FormModal>
  )
}
export default PaymentModal
