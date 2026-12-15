import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Form'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { EMAIL_PATTERN } from '../../services/errors'

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

export function RegisterPage() {
  usePageTitle('Create account')
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const strength = useMemo(() => {
    const value = form.password
    if (!value) return 0
    let score = 0
    if (value.length >= 6) score += 1
    if (value.length >= 10) score += 1
    if (/\d/.test(value)) score += 1
    if (/[^A-Za-z0-9]/.test(value)) score += 1
    return Math.min(4, score)
  }, [form.password])

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your full name.'
    }
    if (!form.email.trim()) {
      next.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!form.password) {
      next.password = 'Create a password.'
    } else if (form.password.length < 6) {
      next.password = 'Use at least 6 characters.'
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
      })
      toast.success(`Your account is ready. Welcome, ${user.name.split(' ')[0]}!`)
      navigate('/menu', { replace: true })
    } catch (error) {
      if (error.fieldErrors) {
        setErrors(error.fieldErrors)
      }
      if (!error.fieldErrors || Object.keys(error.fieldErrors).length === 0) {
        setFormError(error.message || 'Account creation failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell poster={{ script: 'create', main: 'account' }}>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        ) : null}

        <Input
          label="Full name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Alex Morgan"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          leadingIcon={UserRound}
          required
        />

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
            name="new-password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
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
            aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        {form.password ? (
          <div className={`password-strength password-strength--${strength}`}>
            <div className="password-strength__bars" aria-hidden="true">
              {[1, 2, 3, 4].map((bar) => (
                <span key={bar} className={bar <= strength ? 'is-on' : ''} />
              ))}
            </div>
            <span className="password-strength__label">{STRENGTH_LABELS[strength]}</span>
          </div>
        ) : null}

        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          name="confirm-password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          error={errors.confirmPassword}
          leadingIcon={LockKeyhole}
          required
        />

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          Create account
        </Button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  )
}
