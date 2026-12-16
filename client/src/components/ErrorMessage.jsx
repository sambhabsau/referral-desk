// Shows an error in a red box, or nothing when there is no error.
export default function ErrorMessage({ children, testId }) {
  if (!children) return null
  return (
    <p role="alert" data-testid={testId} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {children}
    </p>
  )
}
