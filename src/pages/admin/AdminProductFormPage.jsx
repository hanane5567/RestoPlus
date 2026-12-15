import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DollarSign, Image as ImageIcon, Save, UtensilsCrossed } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { createProduct, updateProduct } from '../../services/productService'
import { formatCurrency } from '../../utils/format'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { FoodImage } from '../../components/ui/FoodImage'
import { Input, Select, Switch, Textarea } from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loading'

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  image: '',
  available: true,
  featured: false,
}

export function AdminProductFormPage() {
  const { productId } = useParams()
  const isEdit = Boolean(productId)
  const { products, categories, loading } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const product = products.find((item) => item.id === productId)
  usePageTitle(isEdit ? 'Edit product' : 'Add product')

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (loading || hydrated) return
    if (product) {
      setForm({
        name: product.name,
        description: product.description,
        price: String(product.price),
        categoryId: product.categoryId,
        image: product.image,
        available: product.available,
        featured: product.featured,
      })
    } else {
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || '' })
    }
    setHydrated(true)
  }, [loading, hydrated, product, categories])

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === form.categoryId),
    [categories, form.categoryId],
  )

  const previewPrice = Number(form.price)
  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter a product name (at least 2 characters).'
    if (form.description.trim().length < 10) {
      next.description = 'Add a short description (at least 10 characters).'
    }
    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      next.price = 'Enter a price greater than 0.'
    }
    if (!form.categoryId) next.categoryId = 'Choose a category.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price) }
      const saved = isEdit
        ? await updateProduct(product.id, payload)
        : await createProduct(payload)
      toast.success(`“${saved.name}” ${isEdit ? 'updated' : 'added to the menu'}.`)
      navigate('/admin/products')
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors)
      if (!error.fieldErrors) {
        setFormError(error.message || 'The product could not be saved.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading || !hydrated) {
    return (
      <div className="admin-page">
        <Skeleton className="skeleton--line skeleton--short" />
        <Skeleton className="skeleton--heading" />
        <div className="admin-form-layout">
          <Skeleton className="skeleton--panel" />
          <Skeleton className="skeleton--summary" />
        </div>
      </div>
    )
  }

  if (isEdit && !product) {
    return (
      <div className="admin-page">
        <EmptyState
          icon={UtensilsCrossed}
          title="Product not found"
          description="This product may have been deleted. Head back to the catalogue to manage the current menu."
          action={
            <Button as={Link} to="/admin/products" variant="primary">
              Back to products
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="admin-page">
      <PageHeader
        backTo="/admin/products"
        backLabel="Back to products"
        poster={{ script: isEdit ? 'edit' : 'new', main: 'product' }}
        description={
          isEdit
            ? 'Changes go live on the storefront as soon as you save.'
            : 'Fill in the details below and the dish will appear on the menu immediately.'
        }
      />

      <form className="admin-form-layout" onSubmit={handleSubmit} noValidate>
        <div className="admin-form-main">
          {formError ? (
            <div className="alert alert--error" role="alert">
              {formError}
            </div>
          ) : null}

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Product details</h2>
                <p className="panel__text">The essentials shown on the menu card.</p>
              </div>
            </div>
            <div className="form-stack">
              <Input
                label="Product name"
                value={form.name}
                onChange={update('name')}
                error={errors.name}
                placeholder="e.g. Truffle Mushroom Pizza"
                maxLength={80}
                required
              />
              <Textarea
                label="Description"
                value={form.description}
                onChange={update('description')}
                error={errors.description}
                placeholder="Describe the dish, its ingredients and what makes it special."
                rows={4}
                maxLength={400}
                hint={`${form.description.length}/400 characters`}
                required
              />
              <div className="form-grid">
                <Input
                  label="Price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={form.price}
                  onChange={update('price')}
                  error={errors.price}
                  leadingIcon={DollarSign}
                  placeholder="0.00"
                  required
                />
                <Select
                  label="Category"
                  value={form.categoryId}
                  onChange={update('categoryId')}
                  error={errors.categoryId}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Image</h2>
                <p className="panel__text">Use a direct image URL. Paste a new one to update the preview.</p>
              </div>
            </div>
            <Input
              label="Image URL"
              type="url"
              value={form.image}
              onChange={update('image')}
              error={errors.image}
              leadingIcon={ImageIcon}
              placeholder="https://images.unsplash.com/…"
              hint="Leave blank to use the restaurant placeholder image."
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Menu visibility</h2>
                <p className="panel__text">Control what clients can order right now.</p>
              </div>
            </div>
            <div className="switch-stack">
              <Switch
                label="Available to order"
                description="When off, the dish remains on the menu but clients can't add it to their cart."
                checked={form.available}
                onChange={(checked) => setForm((current) => ({ ...current, available: checked }))}
              />
              <Switch
                label="Chef's pick"
                description="Featured dishes get a highlight badge and appear first on the home page."
                checked={form.featured}
                onChange={(checked) => setForm((current) => ({ ...current, featured: checked }))}
              />
            </div>
          </section>

          <div className="form-actions">
            <Button type="submit" icon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Add product'}
            </Button>
            <Button
              as={Link}
              to="/admin/products"
              variant="ghost"
              className={saving ? 'is-disabled' : ''}
            >
              Cancel
            </Button>
          </div>
        </div>

        <aside className="admin-form-side">
          <section className="panel">
            <div className="panel__header">
              <h2>Menu preview</h2>
              <span className="panel__meta">Live</span>
            </div>
            <div className="preview-product">
              <div className="preview-product__media">
                <FoodImage
                  src={form.image}
                  alt={form.name || 'Product preview'}
                  className="preview-product__image"
                />
                {form.featured ? <span className="preview-product__flag">Chef&apos;s pick</span> : null}
                {!form.available ? (
                  <span className="preview-product__flag preview-product__flag--muted">
                    Hidden
                  </span>
                ) : null}
              </div>
              <div className="preview-product__body">
                <span className="preview-product__category">
                  {selectedCategory?.name || 'Category'}
                </span>
                <h3>{form.name || 'Product name'}</h3>
                <p>
                  {form.description ||
                    'A short, appetising description will appear here once you add one.'}
                </p>
                <div className="preview-product__footer">
                  <strong>
                    {Number.isFinite(previewPrice) && previewPrice > 0
                      ? formatCurrency(previewPrice)
                      : '$0.00'}
                  </strong>
                  <span className="preview-product__add" aria-hidden="true">
                    Add
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="panel panel--muted">
            <h2 className="panel__title">Good to know</h2>
            <ul className="tip-list">
              <li>Order history keeps the name and price at the time of purchase.</li>
              <li>Hiding a dish doesn&apos;t remove it from existing orders.</li>
              <li>Clients with the dish in their cart will see it marked unavailable.</li>
            </ul>
          </section>
        </aside>
      </form>
    </div>
  )
}
