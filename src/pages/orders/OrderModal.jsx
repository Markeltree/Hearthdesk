import { Col, Row } from 'react-bootstrap'
import Field from '@/components/ui/Field'
import FormModal from '@/components/ui/FormModal'
import { ORDER_STATUSES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import { today } from '@/utils/format'
import { date, money, text, yup } from '@/utils/schema'

const schema = yup.object({
  propertyId: yup.string().required('Choose a property'),
  customerId: yup.string().required('Choose a customer'),
  agentId: yup.string().required('Choose an agent'),
  amount: money('Amount'),
  date: date('Date'),
  status: yup.string().required(),
  notes: text('Notes', 1000),
})

const OrderModal = ({ order, propertyId = '', onClose }) => {
  const { db, saveRecord } = useData()
  const forProperty = (id) => {
    const property = findById(db.properties, id)
    return { amount: property?.price ?? '', agentId: property?.agentId ?? '' }
  }
  const defaults = order ?? { propertyId, customerId: '', date: today(), status: 'Pending', notes: '', ...forProperty(propertyId) }
  const selectable = db.properties.filter((p) => p.status === 'Available' || p.id === order?.propertyId)

  return (
    <FormModal
      title={order ? `Edit ${order.number}` : 'New order'}
      schema={schema}
      defaults={defaults}
      success="Order saved"
      onClose={onClose}
      onSave={(values) => saveRecord('orders', { ...values, id: order?.id })}>
      {(form) => (
        <>
          <Field
            form={form}
            name="propertyId"
            label="Property"
            placeholder="Choose a property"
            hint="Only available properties are listed."
            options={selectable.map((p) => ({ value: p.id, label: `${p.name} (${p.listing})` }))}
            onChange={(event) => {
              form.setValue('propertyId', event.target.value, { shouldValidate: true })
              const { amount, agentId } = forProperty(event.target.value)
              form.setValue('amount', amount)
              form.setValue('agentId', agentId)
            }}
          />
          <Field
            form={form}
            name="customerId"
            label="Customer"
            placeholder="Choose a customer"
            options={db.customers.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Field
            form={form}
            name="agentId"
            label="Agent"
            placeholder="Choose an agent"
            options={db.agents.map((a) => ({ value: a.id, label: a.name }))}
          />
          <Row>
            <Col sm={6}>
              <Field form={form} name="amount" type="number" label={`Amount (${db.settings.currency})`} />
            </Col>
            <Col sm={6}>
              <Field form={form} name="date" type="date" label="Date" />
            </Col>
          </Row>
          <Field
            form={form}
            name="status"
            label="Status"
            options={ORDER_STATUSES}
            hint="Completed marks the property sold or rented. Ended frees a rental."
          />
          <Field form={form} name="notes" type="textarea" label="Notes" className="mb-0" />
        </>
      )}
    </FormModal>
  )
}
export default OrderModal
