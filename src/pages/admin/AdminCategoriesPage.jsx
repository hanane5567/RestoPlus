import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { deleteCategory } from '../../services/categoryService'
import { CategoryIcon } from '../../utils/categoryIcons'
import { pluralize } from '../../utils/format'
import { CategoryFormModal } from '../../components/admin/CategoryFormModal'
import { Button, IconButton } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Loading'

export function AdminCategoriesPage() {
  usePageTitle('Categories')
  const { categories, categoryCounts, loading } = useData()
  const toast = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setModalOpen(true)
  }

  const handleSaved = (category, isEdit) => {
    setModalOpen(false)
    setEditing(null)
    toast.success(isEdit ? `“${category.name}” updated.` : `“${category.name}” added to the menu.`)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteCategory(deleteTarget.id)
      toast.success(`“${deleteTarget.name}” deleted.`)
      setDeleteTarget(null)
    } catch (error) {
      toast.error(error.message || 'The category could not be deleted.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="admin-page">
      <PageHeader
        poster={{ script: 'menu', main: 'categories' }}
        description="Organise the menu into clear sections. Categories appear as filters on the storefront."
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Add category
          </Button>
        }
      />

      {loading ? (
        <div className="category-manage-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="skeleton--category-card" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create your first category so dishes can be grouped and filtered on the menu."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Add category
            </Button>
          }
        />
      ) : (
        <>
          <p className="results-meta">
            {pluralize(categories.length, 'category', 'categories')} ·{' '}
            {pluralize(
              Object.values(categoryCounts).reduce((sum, count) => sum + count, 0),
              'product',
            )}
          </p>
          <div className="category-manage-grid">
            {categories.map((category) => {
              const count = categoryCounts[category.id] || 0
              return (
                <article className="category-manage-card" key={category.id}>
                  <div className="category-manage-card__top">
                    <span className="category-manage-card__icon" aria-hidden="true">
                      <CategoryIcon name={category.icon} size={22} />
                    </span>
                    <div className="category-manage-card__actions">
                      <IconButton
                        icon={Pencil}
                        label={`Edit ${category.name}`}
                        onClick={() => openEdit(category)}
                        size="sm"
                      />
                      <IconButton
                        icon={Trash2}
                        label={
                          count > 0
                            ? `Delete ${category.name} — move its products first`
                            : `Delete ${category.name}`
                        }
                        variant="danger"
                        onClick={() => setDeleteTarget(category)}
                        size="sm"
                        disabled={count > 0}
                      />
                    </div>
                  </div>
                  <h2>{category.name}</h2>
                  <p>{category.description || 'No description yet.'}</p>
                  <div className="category-manage-card__footer">
                    <span>{pluralize(count, 'product')}</span>
                    <Link to={`/admin/products?category=${category.id}`} className="text-link">
                      View products
                    </Link>
                  </div>
                  {count > 0 ? (
                    <p className="category-manage-card__lock">
                      Move or delete its products to remove this category.
                    </p>
                  ) : null}
                </article>
              )
            })}
          </div>
        </>
      )}

      <CategoryFormModal
        open={modalOpen}
        category={editing}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” will be permanently removed from the menu. This can't be undone.`
            : ''
        }
        confirmLabel="Delete category"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
