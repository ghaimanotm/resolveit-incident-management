// Shows a validation message under a form field
export default function FieldError ({ id, message }) {
  if (!message) return null
  return <p id={id} className="field-error" role="alert">{message}</p>
}
