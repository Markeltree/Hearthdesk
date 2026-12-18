import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useData } from '@/store/DataProvider'
import ConfirmModal from './ConfirmModal'
import Icon from './Icon'

const DeleteButton = ({ collection, id, name, label, onDeleted }) => {
  const { removeRecord } = useData()
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button variant="soft-danger" size={label ? undefined : 'sm'} onClick={() => setAsking(true)} aria-label={`Delete ${name}`} title="Delete">
        <Icon name="ri:delete-bin-line" /> {label}
      </Button>
      <ConfirmModal
        show={asking}
        title={`Delete ${name}?`}
        success={`${name} deleted`}
        onClose={() => setAsking(false)}
        onConfirm={async () => {
          await removeRecord(collection, id)
          onDeleted?.()
        }}>
        This cannot be undone.
      </ConfirmModal>
    </>
  )
}
export default DeleteButton
