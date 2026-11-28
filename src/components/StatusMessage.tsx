type StatusMessageProps = {
  type: 'success' | 'error'
  message: string
}

export function StatusMessage({ type, message }: StatusMessageProps) {
  return (
    <p
      role={type === 'success' ? 'status' : 'alert'}
      className={`status-message status-message--${type}`}
    >
      {message}
    </p>
  )
}
