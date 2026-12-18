import { Form } from 'react-bootstrap'

/** One labelled input wired to react-hook-form. Pass `options` for a select, `type="textarea"` for long text. */
const Field = ({ form, name, label, type = 'text', options, placeholder, hint, className = 'mb-3', ...rest }) => {
  const error = form.formState.errors[name]
  const shared = { ...form.register(name), isInvalid: Boolean(error), ...rest }
  let control
  if (options) {
    control = (
      <Form.Select {...shared}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const { value, label: text } = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </Form.Select>
    )
  } else if (type === 'textarea') {
    control = <Form.Control as="textarea" rows={3} placeholder={placeholder} {...shared} />
  } else {
    control = <Form.Control type={type} step={type === 'number' ? 'any' : undefined} placeholder={placeholder} {...shared} />
  }
  return (
    <Form.Group controlId={`field-${name}`} className={className}>
      <Form.Label>{label}</Form.Label>
      {control}
      {hint && !error && <Form.Text muted>{hint}</Form.Text>}
      <Form.Control.Feedback type="invalid">{error?.message}</Form.Control.Feedback>
    </Form.Group>
  )
}
export default Field
