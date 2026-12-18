import { useRef } from 'react'
import { Button } from 'react-bootstrap'
import { useController } from 'react-hook-form'
import { imageUrl, shrinkImage } from '@/utils/images'
import Icon from './Icon'
import useAction from './useAction'

const ImageField = ({ form, name = 'image', round = false, maxSide = 1200 }) => {
  const { field } = useController({ name, control: form.control })
  const input = useRef(null)
  const { busy, run } = useAction()
  const url = imageUrl(field.value)
  const pick = (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) run(async () => field.onChange(await shrinkImage(file, maxSide)))
  }
  return (
    <div className="text-center">
      <div className={`image-field mx-auto mb-3 ${round ? 'image-field-round' : ''}`}>
        {url ? <img src={url} alt="Selected" /> : <Icon name="ri:image-add-line" size={36} className="text-muted" />}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      <div className="d-flex justify-content-center gap-2">
        <Button variant="soft-primary" size="sm" disabled={busy} onClick={() => input.current.click()}>
          {url ? 'Change photo' : 'Upload photo'}
        </Button>
        {url && (
          <Button variant="light" size="sm" onClick={() => field.onChange('')}>
            Remove
          </Button>
        )}
      </div>
    </div>
  )
}
export default ImageField
