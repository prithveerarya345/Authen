// Reusable Alert Component
// Usage: <Alert type="error" message="Something went wrong" />

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

export default function Alert({ type, message }: AlertProps) {
  const styles = {
    success: 'bg-green-50 text-green-800 border-green-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
  }

  return (
    <div className={`p-4 rounded-lg border ${styles[type]}`}>
      {message}
    </div>
  )
}
