import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect } from 'react'
import { Button, Card, Form } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { DEMO_LOGIN, useAuth } from '@/auth/AuthProvider'
import Field from '@/components/ui/Field'
import Logo from '@/components/ui/Logo'
import useAction from '@/components/ui/useAction'
import { BRAND } from '@/config/brand'
import { email, password, requiredText, yup } from '@/utils/schema'

const signInSchema = yup.object({ email: email(), password: yup.string().required('Password is required'), remember: yup.boolean() })
const signUpSchema = yup.object({
  name: requiredText('Name', 80),
  email: email(),
  password: password(),
  confirm: yup.string().oneOf([yup.ref('password')], 'Passwords do not match'),
})

const AuthPage = ({ mode }) => {
  const isSignUp = mode === 'sign-up'
  const { user, signIn, signUp } = useAuth()
  const { state } = useLocation()
  const { busy, run } = useAction()
  const form = useForm({
    resolver: yupResolver(isSignUp ? signUpSchema : signInSchema),
    defaultValues: { name: '', email: '', password: '', confirm: '', remember: false },
  })
  const title = isSignUp ? 'Create account' : 'Sign in'

  useEffect(() => {
    document.title = `${title} | ${BRAND.name}`
    document.body.classList.add('authentication-bg')
    return () => document.body.classList.remove('authentication-bg')
  }, [title])

  if (user) return <Navigate to={state?.from ?? '/'} replace />
  return (
    <div className="account-pages justify-content-center p-3">
      <div className="auth-box">
        <Card className="mb-3">
          <Card.Body className="p-4 p-sm-5">
            <div className="text-center mb-4">
              <Logo />
            </div>
            <h1 className="h4 text-center mb-4">{title}</h1>
            <form onSubmit={form.handleSubmit((values) => run(() => (isSignUp ? signUp(values) : signIn(values))))} noValidate>
              {isSignUp && <Field form={form} name="name" label="Name" autoComplete="name" />}
              <Field form={form} name="email" type="email" label="Email" autoComplete="email" />
              <Field form={form} name="password" type="password" label="Password" autoComplete={isSignUp ? 'new-password' : 'current-password'} />
              {isSignUp ? (
                <Field form={form} name="confirm" type="password" label="Repeat password" autoComplete="new-password" />
              ) : (
                <Form.Check id="remember" className="mb-3" label="Keep me signed in" {...form.register('remember')} />
              )}
              <Button type="submit" className="w-100" disabled={busy}>
                {title}
              </Button>
              {!isSignUp && (
                <Button variant="light" className="w-100 mt-2" disabled={busy} onClick={() => run(() => signIn(DEMO_LOGIN))}>
                  Try the demo account
                </Button>
              )}
            </form>
          </Card.Body>
        </Card>
        <p className="text-center text-white mb-0">
          {isSignUp ? 'Already have an account?' : 'New here?'}{' '}
          <Link to={isSignUp ? '/sign-in' : '/sign-up'} state={state} className="text-white fw-semibold text-decoration-underline">
            {isSignUp ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </div>
    </div>
  )
}
export default AuthPage
