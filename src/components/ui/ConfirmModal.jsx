import { Button, Modal } from 'react-bootstrap'
import useAction from './useAction'

const ConfirmModal = ({ show, title, children, confirmLabel = 'Delete', success, onConfirm, onClose }) => {
  const { busy, run } = useAction()
  const confirm = async () => {
    await run(onConfirm, success)
    onClose()
  }
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onClose}>
          Keep
        </Button>
        <Button variant="danger" onClick={confirm} disabled={busy}>
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
export default ConfirmModal
