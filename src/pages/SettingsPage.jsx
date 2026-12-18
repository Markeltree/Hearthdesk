import { yupResolver } from '@hookform/resolvers/yup'
import { useRef, useState } from 'react'
import { Button, Card, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/auth/AuthProvider'
import ConfirmModal from '@/components/ui/ConfirmModal'
import Field from '@/components/ui/Field'
import ImageField from '@/components/ui/ImageField'
import PageHeader from '@/components/ui/PageHeader'
import useAction from '@/components/ui/useAction'
import { CURRENCIES } from '@/config/options'
import { useData } from '@/store/DataProvider'
import { parseBackup } from '@/store/db'
import { downloadFile } from '@/utils/files'
import { today } from '@/utils/format'
import { email, password, requiredText, yup } from '@/utils/schema'

const SettingsForm = ({ title, schema, defaults, onSave, success, clearAfter, children }) => {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: defaults })
  const { busy, run } = useAction()
  const submit = form.handleSubmit(async (values) => {
    if ((await run(() => onSave(values), success)) && clearAfter) form.reset()
  })
  return (
    <Card as="form" onSubmit={submit} noValidate>
      <Card.Header>
        <Card.Title as="h2" className="h5">
          {title}
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {children(form)}
        <Button type="submit" disabled={busy}>
          Save
        </Button>
      </Card.Body>
    </Card>
  )
}

const profileSchema = yup.object({ name: requiredText('Name', 80), email: email(), image: yup.string() })
const officeSchema = yup.object({ company: requiredText('Company name', 80), currency: yup.string().required() })
const passwordSchema = yup.object({
  current: yup.string().required('Enter your current password'),
  next: password(),
  confirm: yup.string().oneOf([yup.ref('next')], 'Passwords do not match'),
})

const DataCard = () => {
  const { db, replaceAll, loadDemo, clearAll } = useData()
  const { run } = useAction()
  const input = useRef(null)
  const [pending, setPending] = useState(null)
  const pick = (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    run(async () => {
      const backup = parseBackup(await file.text(), CURRENCIES)
      setPending({ title: 'Restore this backup?', label: 'Restore', success: 'Backup restored', action: () => replaceAll(backup) })
    })
  }
  return (
    <Card>
      <Card.Header>
        <Card.Title as="h2" className="h5">
          Data
        </Card.Title>
      </Card.Header>
      <Card.Body>
        <p className="text-muted">
          Everything is saved in this browser only. Clearing site data erases it, so download a backup regularly. Use the backup to move to another
          computer.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <Button onClick={() => downloadFile(`hearthdesk-backup-${today()}.json`, JSON.stringify(db), 'application/json')}>Download backup</Button>
          <Button variant="soft-primary" onClick={() => input.current.click()}>
            Restore backup
          </Button>
          <Button
            variant="light"
            onClick={() =>
              setPending({ title: 'Load the sample data?', label: 'Replace with samples', success: 'Sample data loaded', action: loadDemo })
            }>
            Load sample data
          </Button>
          <Button
            variant="soft-danger"
            onClick={() => setPending({ title: 'Erase all records?', label: 'Erase everything', success: 'All records erased', action: clearAll })}>
            Start empty
          </Button>
        </div>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={pick} />
        <ConfirmModal
          show={Boolean(pending)}
          title={pending?.title}
          confirmLabel={pending?.label}
          success={pending?.success}
          onConfirm={() => pending.action()}
          onClose={() => setPending(null)}>
          This replaces every property, agent, customer, order, payment, review and event you have now. Accounts are kept.
        </ConfirmModal>
      </Card.Body>
    </Card>
  )
}

const SettingsPage = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const { db, updateSettings } = useData()
  return (
    <>
      <PageHeader title="Settings" />
      <Row>
        <Col xl={6}>
          <SettingsForm title="Your profile" schema={profileSchema} defaults={user} onSave={updateProfile} success="Profile saved">
            {(form) => (
              <>
                <ImageField form={form} round maxSide={400} />
                <Field form={form} name="name" label="Name" />
                <Field form={form} name="email" type="email" label="Email" />
              </>
            )}
          </SettingsForm>
        </Col>
        <Col xl={6}>
          <SettingsForm
            key={JSON.stringify(db.settings)}
            title="Office"
            schema={officeSchema}
            defaults={db.settings}
            onSave={updateSettings}
            success="Office settings saved">
            {(form) => (
              <>
                <Field form={form} name="company" label="Company name" hint="Shown on invoices." />
                <Field form={form} name="currency" label="Currency" options={CURRENCIES} hint="Changes the symbol only. Amounts are not converted." />
              </>
            )}
          </SettingsForm>
          <SettingsForm
            title="Password"
            schema={passwordSchema}
            defaults={{ current: '', next: '', confirm: '' }}
            onSave={changePassword}
            success="Password changed"
            clearAfter>
            {(form) => (
              <>
                <Field form={form} name="current" type="password" label="Current password" autoComplete="current-password" />
                <Field form={form} name="next" type="password" label="New password" autoComplete="new-password" />
                <Field form={form} name="confirm" type="password" label="Repeat new password" autoComplete="new-password" />
              </>
            )}
          </SettingsForm>
        </Col>
        <Col xs={12}>
          <DataCard />
        </Col>
      </Row>
    </>
  )
}
export default SettingsPage
