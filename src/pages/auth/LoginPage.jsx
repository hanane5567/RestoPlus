import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Form'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { EMAIL_PATTERN } from '../../services/errors'

const DEMO_ACCOUNTS = [
  {
    role: 'Client',
    email: 'client@restoplus.com',
    password: import.meta.env.DEV ? 'client123' : '',
    icon: UserRound,
  },
  {
    role: 'Administrator',
    email: 'admin@restoplus.com',
    password: import.meta.env.DEV ? 'admin123' : '',
    icon: ShieldCheck,
  },
]

export function LoginPage() {
  usePageTitle('Sign in')
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  const validate = () => {
    const next = {}
    if (!form.email.trim()) {
      next.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const user = await login({ email: form.email, password: form.password })
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
      const safeRedirect =
        redirect && redirect.startsWith('/') && !redirect.startsWith('//') && !/[\\\x00-\x1f]/.test(redirect)
          ? redirect
          : null
      if (user.role === 'admin') {
        navigate('/admin', { replace: true })
      } else if (safeRedirect && !safeRedirect.startsWith('/admin')) {
        navigate(safeRedirect, { replace: true })
      } else {
        navigate('/', { replace: true })
      }
    } catch (error) {
      setFormError(error.message || 'Sign in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password })
    setErrors({})
    setFormError('')
  }

  return (
    <AuthShell poster={{ script: 'sign', main: 'in' }}>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        ) : null}

        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          leadingIcon={Mail}
          required
        />

        <div className="password-field">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            leadingIcon={LockKeyhole}
            className="input--password"
            required
          />
          <button
            type="button"
            className="password-field__toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          Sign in
        </Button>

        <p className="auth-switch">
          New to RestoPlus? <Link to="/register">Create an account</Link>
        </p>
      </form>

      <div className="demo-accounts">
        <div className="demo-accounts__header">
          <span>Demo</span>
        </div>
        <div className="demo-accounts__grid">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon
            return (
              <button
                key={account.email}
                type="button"
                className="demo-account"
                onClick={() => fillDemo(account)}
              >
                <span className="demo-account__icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className="demo-account__copy">
                  <strong>{account.role}</strong>
                  <span>{account.email}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </AuthShell>
  )
}
