import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { deleteProduct, setProductAvailability } from '../../services/productService'
import { CategoryIcon } from '../../utils/categoryIcons'
import { formatCurrency, pluralize } from '../../utils/format'
import { Button, IconButton } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { FoodImage } from '../../components/ui/FoodImage'
import { ConfirmDialog } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { TableSkeleton } from '../../components/ui/Loading'

export function AdminProductsPage() {
  usePageTitle('Products')
  const { products, categories, loading } = useData()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const categoryFilter = searchParams.get('category') || ''

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      if (categoryFilter && product.categoryId !== categoryFilter) return false
      if (!term) return true
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.categoryName?.toLowerCase().includes(term)
      )
    })
  }, [products, categoryFilter, search])

  const setCategoryFilter = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('category', value)
    else next.delete('category')
    setSearchParams(next, { replace: true })
  }

  const toggleAvailability = async (product) => {
    setTogglingId(product.id)
    try {
      await setProductAvailability(product.id, !product.available)
      toast.success(
        `“${product.name}” is now ${product.available ? 'hidden from' : 'visible on'} the menu.`,
      )
    } catch (error) {
      toast.error(error.message || 'Availability could not be changed.')
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      toast.success(`“${deleteTarget.name}” deleted from the menu.`)
      setDeleteTarget(null)
    } catch (error) {
      toast.error(error.message || 'The product could not be deleted.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('')
  }

  return (
    <div className="admin-page">
      <PageHeader
        poster={{ script: 'menu', main: 'products' }}
        description="Manage every dish on the menu — pricing, imagery, category and availability."
        actions={
          <Button as={Link} to="/admin/products/new" icon={Plus}>
            Add product
          </Button>
        }
      />

      <div className="admin-toolbar">
        <div className="admin-search">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
          />
        </div>
        <label className="admin-select">
          <span>Category</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter products by category"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <div className="admin-toolbar__meta">
          <span>{pluralize(filtered.length, 'product')}</span>
          {(search || categoryFilter) && (
            <button type="button" className="text-button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="panel">
          <TableSkeleton rows={6} columns={5} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No products yet"
          description="Add your first dish and it will appear on the storefront immediately."
          action={
            <Button as={Link} to="/admin/products/new" icon={Plus}>
              Add product
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No products match"
          description="Try another search term or a different category."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="panel panel--table">
          <div className="data-table-wrap desktop-only">
            <table className="data-table products-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Availability</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <FoodImage
                          src={product.image}
                          alt={product.name}
                          className="product-cell__thumb"
                        />
                        <div className="product-cell__copy">
                          <Link to={`/admin/products/${product.id}/edit`} className="table-ref">
                            {product.name}
                          </Link>
                          <span className="table-sub line-clamp-1">{product.description}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="category-tag">
                        <CategoryIcon name={product.categoryIcon} size={13} aria-hidden="true" />
                        {product.categoryName}
                      </span>
                    </td>
                    <td className="col-total">{formatCurrency(product.price)}</td>
                    <td>
                      <button
                        type="button"
                        className={`stock-toggle ${product.available ? 'is-on' : 'is-off'}`}
                        onClick={() => toggleAvailability(product)}
                        disabled={togglingId === product.id}
                        aria-pressed={product.available}
                        aria-label={`${product.available ? 'Hide' : 'Show'} ${product.name} on the menu`}
                      >
                        <span className="stock-toggle__dot" aria-hidden="true" />
                        {product.available ? 'Available' : 'Hidden'}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="icon-btn icon-btn--ghost icon-btn--md"
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                        >
                          <Pencil size={17} aria-hidden="true" />
                        </Link>
                        <IconButton
                          icon={Trash2}
                          variant="danger"
                          label={`Delete ${product.name}`}
                          onClick={() => setDeleteTarget(product)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-only product-admin-cards">
            {filtered.map((product) => (
              <article className="product-admin-card" key={product.id}>
                <FoodImage
                  src={product.image}
                  alt={product.name}
                  className="product-admin-card__thumb"
                />
                <div className="product-admin-card__body">
                  <div className="product-admin-card__top">
                    <Link to={`/admin/products/${product.id}/edit`}>{product.name}</Link>
                    <strong>{formatCurrency(product.price)}</strong>
                  </div>
                  <span className="category-tag">
                    <CategoryIcon name={product.categoryIcon} size={13} aria-hidden="true" />
                    {product.categoryName}
                  </span>
                  <div className="product-admin-card__actions">
                    <button
                      type="button"
                      className={`stock-toggle ${product.available ? 'is-on' : 'is-off'}`}
                      onClick={() => toggleAvailability(product)}
                      disabled={togglingId === product.id}
                      aria-pressed={product.available}
                    >
                      <span className="stock-toggle__dot" aria-hidden="true" />
                      {product.available ? 'Available' : 'Hidden'}
                    </button>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="btn btn--ghost btn--sm"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm btn--danger-text"
                      onClick={() => setDeleteTarget(product)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this product?"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” will be removed from the menu immediately. Past orders keep their saved snapshot, including the name and price paid.`
            : ''
        }
        confirmLabel="Delete product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
