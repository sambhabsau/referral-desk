import { Link } from 'react-router-dom'
import { useSession } from './SessionProvider.jsx'
import AuthForm from './AuthForm.jsx'

export default function SignupPage() {
  const { signUp } = useSession()

  return (
    <AuthForm
      title="Create your account"
      buttonText="Sign up"
      buttonTestId="signup-button"
      onSubmit={signUp}
      isNewAccount
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600" data-testid="go-to-login">
            Log in
          </Link>
        </>
      }
    />
  )
}
