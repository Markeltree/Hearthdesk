import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import DataTable from '@/components/ui/DataTable'
import DeleteButton from '@/components/ui/DeleteButton'
import Field from '@/components/ui/Field'
import FormModal from '@/components/ui/FormModal'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import StatusBadge from '@/components/ui/StatusBadge'
import useAction from '@/components/ui/useAction'
import { REVIEW_STATUSES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import { formatDate, today } from '@/utils/format'
import { requiredText, wholeNumber, yup } from '@/utils/schema'

const schema = yup.object({
  propertyId: yup.string().required('Choose a property'),
  customerId: yup.string().required('Choose a customer'),
  rating: wholeNumber('Rating', 5).min(1),
  title: requiredText('Title'),
  comment: requiredText('Comment', 1000),
  status: yup.string().required(),
})
const BLANK = { propertyId: '', customerId: '', rating: 5, title: '', comment: '', status: 'Pending' }
const FILTERS = [
  { key: 'status', label: 'Status', options: REVIEW_STATUSES, value: (r) => r.status },
  { key: 'rating', label: 'Rating', options: ['5', '4', '3', '2', '1'], value: (r) => String(r.rating) },
]

const Stars = ({ rating }) => (
  <span role="img" aria-label={`${rating} out of 5`} className="text-warning">
    {[1, 2, 3, 4, 5].map((n) => (
      <Icon key={n} name={n <= rating ? 'ri:star-fill' : 'ri:star-line'} size={15} />
    ))}
  </span>
)

const ReviewsPage = () => {
  const { db, saveRecord } = useData()
  const { busy, run } = useAction()
  const [editing, setEditing] = useState(null)
  const property = (r) => findById(db.properties, r.propertyId)
  const customer = (r) => findById(db.customers, r.customerId)
  const setStatus = (r, status) => run(() => saveRecord('reviews', { id: r.id, status }), `Review ${status.toLowerCase()}`)
  const columns = [
    { key: 'customer', label: 'Customer', value: (r) => customer(r).name },
    {
      key: 'property',
      label: 'Property',
      value: (r) => property(r).name,
      render: (r) => <Link to={`/properties/${r.propertyId}`}>{property(r).name}</Link>,
    },
    { key: 'rating', label: 'Rating', value: (r) => r.rating, render: (r) => <Stars rating={r.rating} /> },
    {
      key: 'title',
      label: 'Review',
      value: (r) => r.title,
      className: 'review-cell',
      render: (r) => (
        <>
          <div className="fw-medium">{r.title}</div>
          <div className="text-muted">{r.comment}</div>
        </>
      ),
    },
    { key: 'comment', label: 'Comment', value: (r) => r.comment, csvOnly: true },
    { key: 'date', label: 'Date', value: (r) => r.date, render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', value: (r) => r.status, render: (r) => <StatusBadge value={r.status} /> },
  ]
  return (
    <>
      <PageHeader title="Reviews">
        <Button onClick={() => setEditing({})}>
          <Icon name="ri:add-line" /> Add review
        </Button>
      </PageHeader>
      <DataTable
        name="reviews"
        rows={db.reviews}
        columns={columns}
        filters={FILTERS}
        searchText={(r) => `${customer(r).name} ${property(r).name} ${r.title} ${r.comment}`}
        empty="No reviews yet."
        actions={(r) => (
          <>
            {r.status === 'Published' ? (
              <Button variant="light" size="sm" disabled={busy} onClick={() => setStatus(r, 'Hidden')}>
                Hide
              </Button>
            ) : (
              <Button variant="soft-success" size="sm" disabled={busy} onClick={() => setStatus(r, 'Published')}>
                Publish
              </Button>
            )}
            <Button variant="soft-primary" size="sm" title="Edit" aria-label={`Edit ${r.title}`} onClick={() => setEditing({ review: r })}>
              <Icon name="ri:pencil-line" />
            </Button>
            <DeleteButton collection="reviews" id={r.id} name="review" />
          </>
        )}
      />
      {editing && (
        <FormModal
          title={editing.review ? 'Edit review' : 'Add review'}
          schema={schema}
          defaults={editing.review ?? BLANK}
          success="Review saved"
          onClose={() => setEditing(null)}
          onSave={(values) => saveRecord('reviews', { date: today(), ...values, id: editing.review?.id })}>
          {(form) => (
            <>
              <Field
                form={form}
                name="propertyId"
                label="Property"
                placeholder="Choose a property"
                options={db.properties.map((p) => ({ value: p.id, label: p.name }))}
              />
              <Field
                form={form}
                name="customerId"
                label="Customer"
                placeholder="Choose a customer"
                options={db.customers.map((c) => ({ value: c.id, label: c.name }))}
              />
              <Field form={form} name="rating" label="Rating" options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} of 5` }))} />
              <Field form={form} name="title" label="Title" />
              <Field form={form} name="comment" label="Comment" type="textarea" />
              <Field form={form} name="status" label="Status" options={REVIEW_STATUSES} className="mb-0" />
            </>
          )}
        </FormModal>
      )}
    </>
  )
}
export default ReviewsPage
