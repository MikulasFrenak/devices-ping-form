type StatusMessageProps = {
  type: 'success' | 'error' | null
  message: string
}

export function StatusMessage({ type, message }: StatusMessageProps) {
  return (
    <>
      <div role="status" className="status-region">
        {type === 'success' && (
          <p className="status-message status-message--success">{message}</p>
        )}
      </div>
      {type === 'error' && (
        <p role="alert" className="status-message status-message--error">
          {message}
        </p>
      )}
    </>
  )
}
