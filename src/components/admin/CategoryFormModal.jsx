import { useEffect, useState } from 'react'
import { CategoryIcon, CATEGORY_ICON_KEYS } from '../../utils/categoryIcons'
import { createCategory, updateCategory } from '../../services/categoryService'
import { Button } from '../ui/Button'
import { Input, Textarea } from '../ui/Form'
import { Modal } from '../ui/Modal'

export function CategoryFormModal({ open, category, onClose, onSaved }) {
  const isEdit = Boolean(category)
  const [form, setForm] = useState({ name: '', description: '', icon: 'utensils' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm({
      name: category?.name || '',
      description: category?.description || '',
      icon: category?.icon || 'utensils',
    })
    setErrors({})
    setFormError('')
  }, [open, category])

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter a category name (at least 2 characters).'
    if (form.description.length > 180) next.description = 'Use 180 characters or fewer.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!validate()) return
    setSaving(true)
    try {
      const saved = isEdit
        ? await updateCategory(category.id, form)
        : await createCategory(form)
      onSaved(saved, isEdit)
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors)
      if (!error.fieldErrors) setFormError(error.message || 'The category could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      dismissible={!saving}
      size="md"
      title={isEdit ? 'Edit category' : 'Add a category'}
      description={
        isEdit
          ? 'Update how this category appears across the menu.'
          : 'Categories group dishes together on the storefront and in the admin catalogue.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={saving}>
            {isEdit ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="category-form" className="modal-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        ) : null}

        <Input
          label="Category name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          placeholder="e.g. Desserts"
          maxLength={40}
          required
          autoFocus
        />

        <Textarea
          label="Description"
          value={form.description}
          onChange={update('description')}
          error={errors.description}
          placeholder="A short line shown on category cards."
          rows={3}
          maxLength={180}
          hint={`${form.description.length}/180 characters`}
        />

        <fieldset className="icon-picker">
          <legend>Icon</legend>
          <div className="icon-picker__grid">
            {CATEGORY_ICON_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`icon-picker__option ${form.icon === key ? 'is-selected' : ''}`}
                onClick={() => setForm((current) => ({ ...current, icon: key }))}
                aria-label={`Use ${key.replace('-', ' ')} icon`}
                aria-pressed={form.icon === key}
              >
                <CategoryIcon name={key} size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}
