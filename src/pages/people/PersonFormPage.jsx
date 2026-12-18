import { yupResolver } from '@hookform/resolvers/yup'
import { Button, Card, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Field from '@/components/ui/Field'
import ImageField from '@/components/ui/ImageField'
import NotFound from '@/components/ui/NotFound'
import PageHeader from '@/components/ui/PageHeader'
import useAction from '@/components/ui/useAction'
import { useData } from '@/store/DataProvider'
import { findById } from '@/store/db'
import { PEOPLE } from './config'

const PersonForm = ({ collection, person }) => {
  const config = PEOPLE[collection]
  const { db, saveRecord } = useData()
  const navigate = useNavigate()
  const { busy, run } = useAction()
  const form = useForm({ resolver: yupResolver(config.schema), defaultValues: person ?? config.blank })
  const back = person ? `/${collection}/${person.id}` : `/${collection}`

  const submit = form.handleSubmit((values) =>
    run(async () => {
      const saved = await saveRecord(collection, { ...values, id: person?.id })
      navigate(`/${collection}/${saved.id}`, { replace: true })
    }, `${values.name} saved`),
  )
  const fields = [
    { name: 'name', label: 'Full name', md: 6 },
    { name: 'status', label: 'Status', options: config.statuses, md: 6 },
    { name: 'email', label: 'Email', type: 'email', md: 6 },
    { name: 'phone', label: 'Phone', type: 'tel', md: 6 },
    { name: 'city', label: 'City', md: 12 },
    ...config.fields(db.settings.currency),
  ]
  return (
    <>
      <PageHeader title={person ? `Edit ${person.name}` : `Add ${config.one}`} back={back} />
      <form onSubmit={submit} noValidate>
        <Row>
          <Col xl={3}>
            <Card>
              <Card.Body>
                <ImageField form={form} round maxSide={400} />
              </Card.Body>
            </Card>
          </Col>
          <Col xl={9}>
            <Card>
              <Card.Body>
                <Row>
                  {fields.map(({ md, ...field }) => (
                    <Col md={md} key={field.name}>
                      <Field form={form} {...field} />
                    </Col>
                  ))}
                </Row>
              </Card.Body>
              <Card.Footer className="d-flex justify-content-end gap-2 border-top">
                <Link to={back} className="btn btn-light">
                  Cancel
                </Link>
                <Button type="submit" disabled={busy}>
                  Save {config.one}
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </form>
    </>
  )
}

const PersonFormPage = ({ collection }) => {
  const { id } = useParams()
  const { db } = useData()
  const person = id && findById(db[collection], id)
  if (id && !person) return <NotFound what={PEOPLE[collection].one} back={`/${collection}`} />
  return <PersonForm key={id ?? 'new'} collection={collection} person={person} />
}
export default PersonFormPage
