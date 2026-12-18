import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import listPlugin from '@fullcalendar/list'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import dayjs from 'dayjs'
import { useState } from 'react'
import { Button, Card, Col, Row } from 'react-bootstrap'
import DeleteButton from '@/components/ui/DeleteButton'
import Field from '@/components/ui/Field'
import FormModal from '@/components/ui/FormModal'
import Icon from '@/components/ui/Icon'
import PageHeader from '@/components/ui/PageHeader'
import useAction from '@/components/ui/useAction'
import { EVENT_CATEGORIES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { date, requiredText, text, yup } from '@/utils/schema'

const LOCAL = 'YYYY-MM-DDTHH:mm'
const schema = yup.object({
  title: requiredText('Title'),
  category: yup.string().required(),
  start: date('Start'),
  end: yup.string().test('after', 'End must be after the start', (end, { parent }) => !end || end > parent.start),
  notes: text('Notes', 1000),
})
const colorOf = (category) => EVENT_CATEGORIES.find((c) => c.value === category)?.color ?? 'primary'
const newEvent = (start) => ({ title: '', category: 'Viewing', start: start.format(LOCAL), end: start.add(1, 'hour').format(LOCAL), notes: '' })

const CalendarPage = () => {
  const { db, saveRecord } = useData()
  const { run } = useAction()
  const [editing, setEditing] = useState(null)
  const events = db.events.map(({ id, title, category, start, end }) => ({
    id,
    title,
    start,
    end: end || undefined,
    classNames: [`bg-${colorOf(category)}`],
  }))

  const move = async (info) => {
    const { id, start, end } = info.event
    const saved = await run(
      () => saveRecord('events', { id, start: dayjs(start).format(LOCAL), end: end ? dayjs(end).format(LOCAL) : '' }),
      'Event moved',
    )
    if (!saved) info.revert()
  }

  return (
    <>
      <PageHeader title="Calendar">
        <Button onClick={() => setEditing(newEvent(dayjs().add(1, 'hour').startOf('hour')))}>
          <Icon name="ri:add-line" /> Add event
        </Button>
      </PageHeader>
      <Card>
        <Card.Body>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView={window.innerWidth < 768 ? 'listMonth' : 'dayGridMonth'}
            headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,listMonth' }}
            buttonText={{ today: 'Today', month: 'Month', week: 'Week', list: 'List' }}
            height="auto"
            allDaySlot={false}
            dayMaxEvents={3}
            editable
            events={events}
            dateClick={({ date: clicked, allDay }) => setEditing(newEvent(allDay ? dayjs(clicked).hour(9) : dayjs(clicked)))}
            eventClick={({ event }) => setEditing(db.events.find((e) => e.id === event.id))}
            eventDrop={move}
            eventResize={move}
          />
        </Card.Body>
      </Card>
      {editing && (
        <FormModal
          title={editing.id ? 'Edit event' : 'Add event'}
          schema={schema}
          defaults={editing}
          success="Event saved"
          onClose={() => setEditing(null)}
          onSave={(values) => saveRecord('events', { ...values, id: editing.id })}
          extra={
            editing.id && <DeleteButton collection="events" id={editing.id} name={editing.title} label="Delete" onDeleted={() => setEditing(null)} />
          }>
          {(form) => (
            <>
              <Field form={form} name="title" label="Title" />
              <Field form={form} name="category" label="Category" options={EVENT_CATEGORIES.map((c) => c.value)} />
              <Row>
                <Col sm={6}>
                  <Field form={form} name="start" type="datetime-local" label="Start" />
                </Col>
                <Col sm={6}>
                  <Field form={form} name="end" type="datetime-local" label="End (optional)" />
                </Col>
              </Row>
              <Field form={form} name="notes" type="textarea" label="Notes" className="mb-0" />
            </>
          )}
        </FormModal>
      )}
    </>
  )
}
export default CalendarPage
