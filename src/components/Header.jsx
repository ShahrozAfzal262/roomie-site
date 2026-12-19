import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { SearchIcon, BasketIcon, UserIcon } from './Icons'
import { useStore } from '../store'

const NAV = ['products', 'story', 'manufacturing', 'packaging']
const SPY = ['top', 'about', ...NAV, 'help']

/** Which section is currently in the middle of the screen. */
function useScrollSpy() {
  const [active, setActive] = useState('top')
  useEffect(() => {
    const els = SPY.map((id) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

export default function Header() {
  const { cartCount, setPanel } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useScrollSpy()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <a href="#top" className="logo">
        roomie<sup>TM</sup>
      </a>

      <nav className={`nav ${menuOpen ? 'open' : ''}`}>
        {NAV.map((link) => (
          <a
            key={link}
            href={`#${link}`}
            className={active === link ? 'active' : ''}
            onClick={() => setMenuOpen(false)}
          >
            {link}
            {active === link && <motion.span layoutId="nav-underline" className="nav-underline" />}
          </a>
        ))}
      </nav>

      <div className="header-icons">
        <button aria-label="Search" onClick={() => setPanel('search')}>
          <SearchIcon />
        </button>
        <button aria-label="Cart" className="cart-btn" onClick={() => setPanel('cart')}>
          <BasketIcon />
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                className="cart-count"
                initial={{ scale: 0, rotateY: 180 }}
                animate={{ scale: 1, rotateY: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <button aria-label="Account" onClick={() => setPanel('account')}>
          <UserIcon />
        </button>
        <button className={`burger ${menuOpen ? 'x' : ''}`} aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
