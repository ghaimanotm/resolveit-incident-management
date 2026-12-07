// Accessible loading message (screen readers announce it politely)
export default function Loading ({ text = 'Loading…' }) {
  return <p className="loading" role="status" aria-live="polite">{text}</p>
}
