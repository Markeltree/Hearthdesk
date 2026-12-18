import { yupResolver } from '@hookform/resolvers/yup'
import { Button, Modal } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import useAction from './useAction'

/** Modal with a validated form. Mount it only while it is open so it always starts fresh. */
const FormModal = ({ title, schema, defaults, onSave, onClose, success, extra, children }) => {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: defaults })
  const { busy, run } = useAction()
  const submit = form.handleSubmit(async (values) => {
    if (await run(() => onSave(values), success)) onClose()
  })
  return (
    <Modal show onHide={onClose} centered backdrop="static">
      <form onSubmit={submit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{children(form)}</Modal.Body>
        <Modal.Footer>
          {extra && <div className="me-auto">{extra}</div>}
          <Button variant="light" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Save
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
export default FormModal
