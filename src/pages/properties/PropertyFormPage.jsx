import { yupResolver } from '@hookform/resolvers/yup'
import { Button, Card, Col, Form, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Field from '@/components/ui/Field'
import ImageField from '@/components/ui/ImageField'
import NotFound from '@/components/ui/NotFound'
import PageHeader from '@/components/ui/PageHeader'
import useAction from '@/components/ui/useAction'
import { FEATURES, LISTING_TYPES, PROPERTY_TYPES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import { money, requiredText, text, wholeNumber, yup } from '@/utils/schema'

const schema = yup.object({
  name: requiredText('Name'),
  type: yup.string().required(),
  listing: yup.string().required(),
  price: money('Price'),
  beds: wholeNumber('Bedrooms', 100),
  baths: wholeNumber('Bathrooms', 100),
  area: wholeNumber('Area', 10000000),
  address: requiredText('Address', 200),
  city: requiredText('City', 80),
  agentId: yup.string(),
  features: yup.array().of(yup.string()),
  description: text('Description', 2000),
  image: yup.string(),
})

const BLANK = {
  name: '',
  type: 'House',
  listing: 'Sale',
  price: '',
  beds: 0,
  baths: 0,
  area: '',
  address: '',
  city: '',
  agentId: '',
  features: [],
  description: '',
  image: '',
}

const PropertyForm = ({ property }) => {
  const { db, saveRecord } = useData()
  const navigate = useNavigate()
  const { busy, run } = useAction()
  const form = useForm({ resolver: yupResolver(schema), defaultValues: property ?? BLANK })
  const { currency } = db.settings
  const back = property ? `/properties/${property.id}` : '/properties'

  const submit = form.handleSubmit((values) =>
    run(async () => {
      const saved = await saveRecord('properties', { ...values, id: property?.id })
      navigate(`/properties/${saved.id}`, { replace: true })
    }, 'Property saved'),
  )

  return (
    <>
      <PageHeader title={property ? `Edit ${property.name}` : 'Add property'} back={back} />
      <form onSubmit={submit} noValidate>
        <Row>
          <Col xl={4}>
            <Card>
              <Card.Body>
                <ImageField form={form} />
              </Card.Body>
            </Card>
          </Col>
          <Col xl={8}>
            <Card>
              <Card.Body>
                <Field form={form} name="name" label="Name" placeholder="Maple Court Residence" />
                <Row>
                  <Col md={4}>
                    <Field form={form} name="type" label="Type" options={PROPERTY_TYPES} />
                  </Col>
                  <Col md={4}>
                    <Field form={form} name="listing" label="Listed for" options={LISTING_TYPES} />
                  </Col>
                  <Col md={4}>
                    <Field
                      form={form}
                      name="price"
                      type="number"
                      label={`${form.watch('listing') === 'Rent' ? 'Rent per year' : 'Price'} (${currency})`}
                    />
                  </Col>
                  <Col md={4}>
                    <Field form={form} name="beds" type="number" label="Bedrooms" />
                  </Col>
                  <Col md={4}>
                    <Field form={form} name="baths" type="number" label="Bathrooms" />
                  </Col>
                  <Col md={4}>
                    <Field form={form} name="area" type="number" label="Area (sq ft)" />
                  </Col>
                  <Col md={8}>
                    <Field form={form} name="address" label="Address" />
                  </Col>
                  <Col md={4}>
                    <Field form={form} name="city" label="City" />
                  </Col>
                </Row>
                <Field
                  form={form}
                  name="agentId"
                  label="Agent"
                  placeholder="No agent"
                  options={db.agents.map((a) => ({ value: a.id, label: a.name }))}
                />
                <fieldset className="mb-3">
                  <legend className="form-label fs-14">Features</legend>
                  <div className="d-flex flex-wrap gap-3">
                    {FEATURES.map((feature) => (
                      <Form.Check
                        key={feature}
                        id={`feature-${feature}`}
                        type="checkbox"
                        label={feature}
                        value={feature}
                        {...form.register('features')}
                      />
                    ))}
                  </div>
                </fieldset>
                <Field form={form} name="description" type="textarea" label="Description" />
              </Card.Body>
              <Card.Footer className="d-flex justify-content-end gap-2 border-top">
                <Link to={back} className="btn btn-light">
                  Cancel
                </Link>
                <Button type="submit" disabled={busy}>
                  Save property
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </form>
    </>
  )
}

const PropertyFormPage = () => {
  const { id } = useParams()
  const { db } = useData()
  const property = id && findById(db.properties, id)
  if (id && !property) return <NotFound what="property" back="/properties" />
  return <PropertyForm key={id ?? 'new'} property={property} />
}
export default PropertyFormPage
