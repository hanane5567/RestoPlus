import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Leaf,
  UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { ProductCard } from '../../components/product/ProductCard'
import { ProductCardSkeleton } from '../../components/ui/Loading'
import { FoodImage } from '../../components/ui/FoodImage'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { useNavigate } from 'react-router-dom'
import restoplusHero from '../../../images/restoplus.png'

const HERO_SMALL =
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80'

export function HomePage() {
  usePageTitle()
  const { products, loading, error } = useData()
  const { user } = useAuth()
  const { addItem } = useCart()
  const toast = useToast()
  const navigate = useNavigate()

  const featured = useMemo(() => {
    const available = products.filter((product) => product.available)
    const picks = available.filter((product) => product.featured)
    return (picks.length > 0 ? picks : available).slice(0, 4)
  }, [products])

  const handleAdd = async (product) => {
    if (!user) {
      toast.info('Sign in to start your order.')
      navigate(`/login?redirect=${encodeURIComponent('/menu')}`)
      return
    }
    try {
      await addItem(product.id, 1)
      toast.success(`${product.name} added to your cart.`)
    } catch (err) {
      toast.error(err.message || 'This item could not be added.')
    }
  }

  return (
    <div className="home">
      <section className="hero">
        <h1 className="sr-only">RestoPlus — Seasonal dishes, made fresh daily.</h1>
        <img
          src={restoplusHero}
          alt="RestoPlus — Seasonal dishes, made fresh daily."
          width="1672"
          height="941"
          className="hero__banner"
        />
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="featured-heading">
            <h2 className="featured-title">
              <span className="featured-title__top">
                Dishes <em className="featured-title__script">worth</em>
              </span>
              <span className="featured-title__bottom">coming back for</span>
            </h2>
            <Link to="/menu" className="featured-heading__link text-link">
              Browse everything <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="product-grid">
            {loading
              ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
              : featured.map((product) => (
                  <ProductCard key={product.id} product={product} onAdd={handleAdd} />
                ))}
          </div>
        </div>
      </section>

      <section className="section story-section">
        <div className="container story-grid">
          <div className="story-media">
            <FoodImage src={HERO_SMALL} alt="Chef plating a seasonal dish" />
            <div className="story-media__card">
              <UtensilsCrossed size={20} aria-hidden="true" />
              <div>
                <strong>Cooked from scratch</strong>
                <span>Every sauce, stock and dough.</span>
              </div>
            </div>
          </div>
          <div className="story-copy">
            <p className="eyebrow">The RestoPlus way</p>
            <h2>Simple food, done properly.</h2>
            <p>
              We keep our menu focused and our ingredients honest. Doughs rest for
              48 hours, vegetables arrive from the market each morning and every
              plate leaves the pass the moment it&apos;s ready.
            </p>
            <ul className="check-list">
              <li>
                <span aria-hidden="true"><Leaf size={15} /></span>
                Seasonal produce, sourced close to home.
              </li>
              <li>
                <span aria-hidden="true"><ChefHat size={15} /></span>
                A small kitchen team that knows every dish.
              </li>
              <li>
                <span aria-hidden="true"><Clock3 size={15} /></span>
                Live order tracking, from kitchen to table.
              </li>
            </ul>
            <Link to="/menu" className="btn btn--primary btn--md">
              Order something delicious
            </Link>
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="container">
          <div className="cta-band">
            <div>
              <p className="eyebrow eyebrow--light">Hungry yet?</p>
              <h2>The kitchen is open.</h2>
              <p>Browse today&apos;s menu and have your favourites ready in a few taps.</p>
            </div>
            <Link to="/menu" className="btn btn--light btn--lg">
              Start your order
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
