import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Search, SearchX, UtensilsCrossed, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { ProductCard } from '../../components/product/ProductCard'
import { ProductCardSkeleton } from '../../components/ui/Loading'
import { FoodImage } from '../../components/ui/FoodImage'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import pizzaHero from '../../../images/pizza.png'
import startersImg from '../../../images/starters.png'
import pastaImg from '../../../images/pasta.png'
import saladesImg from '../../../images/salades.png'
import dessertsImg from '../../../images/Desserts.png'

const CATEGORY_MEDIA = {
  starters: { src: startersImg, variant: 'studio' },
  pizza: { src: pizzaHero, variant: 'cutout' },
  pasta: { src: pastaImg, variant: 'cutout' },
  salads: { src: saladesImg, variant: 'studio' },
  salades: { src: saladesImg, variant: 'studio' },
  desserts: { src: dessertsImg, variant: 'studio' },
}

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
]

const POSTER_LINES = ['Eat. Share.', 'Enjoy.']

export function MenuPage() {
  usePageTitle('Menu')
  const { products, categories, categoryCounts, loading, error, refresh } = useData()
  const { user } = useAuth()
  const { addItem } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('recommended')
  const [addingId, setAddingId] = useState(null)
  const resultsRef = useRef(null)

  const activeCategory = searchParams.get('category') || ''

  const setCategory = (id) => {
    const next = new URLSearchParams(searchParams)
    if (id) next.set('category', id)
    else next.delete('category')
    setSearchParams(next, { replace: true })
  }

  /* Category plates: cover photo, dish count and a small poster badge. */
  const categoryTiles = useMemo(() => {
    if (!categories.length) return []

    const itemsByCategory = new Map()
    products.forEach((product) => {
      const bucket = itemsByCategory.get(product.categoryId)
      if (bucket) bucket.push(product)
      else itemsByCategory.set(product.categoryId, [product])
    })

    const badges = new Map()
    const badged = new Set()

    const featuredRank = [...categories]
      .map((category) => ({
        id: category.id,
        score: (itemsByCategory.get(category.id) || []).filter((item) => item.featured).length,
      }))
      .sort((a, b) => b.score - a.score)

    if (featuredRank[0]?.score > 0) {
      badges.set(featuredRank[0].id, "Chef's pick")
      badged.add(featuredRank[0].id)
    }

    const popular = [...categories]
      .filter((category) => !badged.has(category.id))
      .sort(
        (a, b) =>
          (itemsByCategory.get(b.id)?.length || 0) - (itemsByCategory.get(a.id)?.length || 0),
      )[0]

    if (popular && (itemsByCategory.get(popular.id)?.length || 0) > 0) {
      badges.set(popular.id, 'Popular')
      badged.add(popular.id)
    }

    const newest = [...categories]
      .filter((category) => !badged.has(category.id))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]

    if (newest) badges.set(newest.id, 'New')

    return categories.map((category) => {
      const items = itemsByCategory.get(category.id) || []
      const cover = items.find((item) => item.featured) || items[0]
      const localMedia =
        CATEGORY_MEDIA[category.id] || CATEGORY_MEDIA[category.name?.toLowerCase()]
      return {
        id: category.id,
        name: category.name,
        cover: localMedia?.src || cover?.image || '',
        mediaVariant: localMedia?.variant || 'photo',
        count: items.length,
        badge: badges.get(category.id) || '',
      }
    })
  }, [categories, products])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let result = products.filter((product) => {
      if (activeCategory && product.categoryId !== activeCategory) return false
      if (!term) return true
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.categoryName?.toLowerCase().includes(term)
      )
    })

    if (sort === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price)
    } else if (sort === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price)
    } else if (sort === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name))
    } else {
      result = [...result].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1
        return a.name.localeCompare(b.name)
      })
    }
    return result
  }, [products, activeCategory, search, sort])

  const activeCategoryName = categories.find((category) => category.id === activeCategory)?.name

  const handleAdd = async (product) => {
    if (!user) {
      toast.info('Sign in to start your order.')
      navigate(`/login?redirect=${encodeURIComponent('/menu')}`)
      return
    }
    setAddingId(product.id)
    try {
      await addItem(product.id, 1)
      toast.success(`${product.name} added to your cart.`)
    } catch (err) {
      toast.error(err.message || 'This item could not be added.')
    } finally {
      setAddingId(null)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setCategory('')
  }

  const scrollToResults = () => {
    const node = resultsRef.current
    if (!node) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const top = node.getBoundingClientRect().top + window.scrollY - 104
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const handleTileClick = (categoryId) => {
    setCategory(activeCategory === categoryId ? '' : categoryId)
    scrollToResults()
  }

  return (
    <div className="menu-page">
      <section className="menu-poster">
        <div className="container menu-poster__inner">
          <div className="menu-poster__text">
            <h1 className="menu-poster__title">
              {POSTER_LINES.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
          </div>
        </div>

        <img
          src={pizzaHero}
          alt=""
          width="1264"
          height="848"
          className="menu-poster__photo"
        />
      </section>

      <section className="menu-catalogue">
        <div className="container">
          <div className="menu-catalogue__head">
            <h2 className="featured-title menu-catalogue__title">
              <span className="featured-title__top">
                <em className="featured-title__script">our</em>
              </span>
              <span className="featured-title__bottom">menu</span>
            </h2>
            {activeCategory ? (
              <button type="button" className="text-button" onClick={() => setCategory('')}>
                Show all dishes
              </button>
            ) : null}
          </div>

          {loading ? (
            <div className="plate-grid" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="plate-tile plate-tile--skeleton">
                  <span className="plate-tile__media plate-tile__media--skeleton" />
                  <span className="plate-tile__name" />
                </div>
              ))}
            </div>
          ) : (
            <div className="plate-grid" role="group" aria-label="Filter the menu by course">
              {categoryTiles.map((tile) => {
                const isActive = activeCategory === tile.id
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className={`plate-tile ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleTileClick(tile.id)}
                    aria-pressed={isActive}
                  >
                    <span className={`plate-tile__media plate-tile__media--${tile.mediaVariant}`}>
                      {tile.mediaVariant === 'photo' ? (
                        <FoodImage src={tile.cover} alt="" />
                      ) : (
                        <img src={tile.cover} alt="" className="plate-tile__img" />
                      )}
                      {tile.badge ? <span className="plate-tile__badge">{tile.badge}</span> : null}
                    </span>
                    <span className="plate-tile__name">{tile.name}</span>
                    <span className="plate-tile__order">
                      {isActive ? 'Showing' : 'Order'}
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                    <span className="sr-only">
                      {tile.count} {tile.count === 1 ? 'dish' : 'dishes'}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className="container menu-content" ref={resultsRef}>
        <div className="catalogue-toolbar">
          <div className="menu-search">
            <Search size={18} className="menu-search__icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dishes, ingredients…"
              aria-label="Search the menu"
              className="menu-search__input"
            />
            {search ? (
              <button
                type="button"
                className="menu-search__clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>

          <label className="sort-control">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort dishes"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="results-bar">
          <p>
            {loading
              ? 'Setting the menu…'
              : `${filtered.length} ${filtered.length === 1 ? 'dish' : 'dishes'}${
                  activeCategoryName ? ` in ${activeCategoryName}` : ''
                }${search ? ` matching “${search}”` : ''}`}
          </p>
          {(search || activeCategory) && !loading ? (
            <button type="button" className="text-button" onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </div>

        {error ? (
          <div className="error-panel" role="alert">
            <div>
              <h2>We couldn&apos;t load the menu</h2>
              <p>{error}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={refresh}>
              Try again
            </Button>
          </div>
        ) : null}

        {loading ? (
          <div className="product-grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="The menu is being prepared"
            description={
              user?.role === 'admin'
                ? 'Add your first product to start filling the storefront.'
                : 'Our kitchen is updating the menu. Please check back in a little while.'
            }
            action={
              user?.role === 'admin' ? (
                <Button as={Link} to="/admin/products/new" variant="primary">
                  Add a product
                </Button>
              ) : null
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No dishes match your search"
            description="Try a different keyword or browse another category — there's plenty more on the menu."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
                adding={addingId === product.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
