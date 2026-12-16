import { Link } from 'react-router-dom'
import { useSession } from './SessionProvider.jsx'
import AuthForm from './AuthForm.jsx'

export default function LoginPage() {
  const { signIn } = useSession()

  return (
    <AuthForm
      title="Welcome back"
      buttonText="Log in"
      buttonTestId="login-button"
      onSubmit={signIn}
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="font-medium text-indigo-600" data-testid="go-to-signup">
            Create an account
          </Link>
        </>
      }
    />
  )
}
