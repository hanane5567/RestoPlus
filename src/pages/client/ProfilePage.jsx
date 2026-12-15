import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Mail, MapPin, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { updateProfile } from '../../services/userService'
import { formatDate } from '../../utils/format'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/PageHeader'

export function ProfilePage() {
  usePageTitle('My profile')
  const { user, updateUser } = useAuth()
  const { orders } = useData()
  const toast = useToast()

  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || '',
    address: user.address || '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const myOrders = orders.filter((order) => order.userId === user.id)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.'
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number, or leave it blank.'
    }
    if (form.address.length > 200) next.address = 'Use 200 characters or fewer.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const updated = await updateProfile(user.id, form)
      updateUser(updated)
      toast.success('Your profile has been updated.')
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors)
      toast.error(error.message || 'Your profile could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setForm({ name: user.name, phone: user.phone || '', address: user.address || '' })
    setErrors({})
  }

  return (
    <div className="container content-page">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Keep your contact details up to date so the restaurant can reach you about an order."
      />

      <div className="profile-layout">
        <aside className="profile-card">
          <Avatar name={user.name} size="xl" />
          <h2>{user.name}</h2>
          <span className="profile-card__role">
            <ShieldCheck size={14} aria-hidden="true" />
            {user.role === 'admin' ? 'Administrator' : 'Client account'}
          </span>
          <p className="profile-card__email">{user.email}</p>

          <dl className="profile-stats">
            <div>
              <dt>Orders placed</dt>
              <dd>{myOrders.length}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>

          <Button as={Link} to="/orders" variant="secondary" fullWidth icon={ClipboardList}>
            View my orders
          </Button>
        </aside>

        <form className="panel profile-form" onSubmit={handleSubmit} noValidate>
          <div className="panel__header">
            <div>
              <h2>Personal details</h2>
              <p className="panel__text">Used for order confirmations and contact.</p>
            </div>
          </div>

          <div className="form-grid">
            <Input
              label="Full name"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
              leadingIcon={UserRound}
              autoComplete="name"
              required
            />
            <Input
              label="Email address"
              type="email"
              value={user.email}
              disabled
              leadingIcon={Mail}
              hint="Email can't be changed in this demo."
            />
            <Input
              label="Phone number"
              type="tel"
              value={form.phone}
              onChange={update('phone')}
              error={errors.phone}
              leadingIcon={Phone}
              placeholder="+1 (415) 555-0123"
              autoComplete="tel"
            />
            <Input
              label="Address"
              value={form.address}
              onChange={update('address')}
              error={errors.address}
              leadingIcon={MapPin}
              placeholder="Street, city"
              autoComplete="street-address"
              hint="Optional — useful for delivery instructions."
            />
          </div>

          <div className="form-actions">
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
            <Button type="button" variant="ghost" onClick={handleReset} disabled={saving}>
              Reset
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
