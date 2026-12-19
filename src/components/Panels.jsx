import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useStore } from '../store'
import { products, getProduct, FINISH_LABEL } from '../data/products'
import Scene3D from './Scene3D'
import { ArrowIcon, SearchIcon } from './Icons'

const ease = [0.22, 1, 0.36, 1]

function useEsc(onClose, active) {
  useEffect(() => {
    if (!active) return
    const fn = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose, active])
}

function Backdrop({ onClick }) {
  return (
    <motion.div
      className="backdrop"
      onClick={onClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    />
  )
}

/* ---------------- cart ---------------- */

function CartDrawer({ onClose }) {
  const { cart, setQty, cartTotal } = useStore()
  const [done, setDone] = useState(false)
  return (
    <motion.aside
      className="drawer"
      initial={{ x: '100%', rotateY: -25, transformPerspective: 1200 }}
      animate={{ x: 0, rotateY: 0, transition: { duration: 0.6, ease } }}
      exit={{ x: '100%', rotateY: -15, transition: { duration: 0.35, ease } }}
      style={{ transformOrigin: '100% 50%' }}
    >
      <div className="drawer-head">
        <h3>your cart</h3>
        <button onClick={onClose} className="close" aria-label="Close">
          ×
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="drawer-empty">
          <p>Your cart is empty.</p>
          <a href="#products" className="text-link" onClick={onClose}>
            browse products <ArrowIcon />
          </a>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            <AnimatePresence initial={false}>
              {cart.map((item, i) => {
                const p = getProduct(item.id)
                return (
                  <motion.li
                    key={`${item.id}-${item.finish}`}
                    layout
                    initial={{ opacity: 0, rotateX: -60 }}
                    animate={{ opacity: 1, rotateX: 0 }}
                    exit={{ opacity: 0, x: 60 }}
                  >
                    <div className={`cart-thumb thumb-${item.id} finish-${item.finish}`} />
                    <div className="cart-info">
                      <strong>{p.name}</strong>
                      <span>{FINISH_LABEL[item.finish]}</span>
                      <div className="qty">
                        <button onClick={() => setQty(i, item.qty - 1)} aria-label="Decrease">−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => setQty(i, item.qty + 1)} aria-label="Increase">+</button>
                      </div>
                    </div>
                    <div className="cart-price">
                      ${p.price * item.qty}
                      <button className="remove" onClick={() => setQty(i, 0)}>
                        remove
                      </button>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
          <div className="drawer-foot">
            <div className="total">
              <span>total</span>
              <strong>${cartTotal}</strong>
            </div>
            {done ? (
              <p className="note">Checkout isn't connected yet — this is a demo store.</p>
            ) : (
              <button className="cart-cta full" onClick={() => setDone(true)}>
                checkout — ${cartTotal}
              </button>
            )}
          </div>
        </>
      )}
    </motion.aside>
  )
}

/* ---------------- search ---------------- */

function SearchOverlay({ onClose }) {
  const { setModal } = useStore()
  const [q, setQ] = useState('')
  const input = useRef()
  useEffect(() => input.current?.focus(), [])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return products
    return products.filter((p) => `${p.name} ${p.type} ${p.category} ${p.finishes.join(' ')}`.toLowerCase().includes(s))
  }, [q])

  return (
    <motion.div
      className="search"
      initial={{ opacity: 0, y: -40, rotateX: 20, transformPerspective: 1200 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.55, ease } }}
      exit={{ opacity: 0, y: -30, transition: { duration: 0.25 } }}
      style={{ transformOrigin: '50% 0%' }}
    >
      <div className="search-bar">
        <SearchIcon />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="search plants, planters, terrariums…" />
        <button onClick={onClose} className="close" aria-label="Close">
          ×
        </button>
      </div>
      <ul className="search-results">
        {results.map((p, i) => (
          <motion.li key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.05 * i } }}>
            <button
              onClick={() => {
                onClose()
                setModal(p.id)
              }}
            >
              <span className="sr-name">{p.name}</span>
              <span className="sr-type">{p.type}</span>
              <span className="sr-price">${p.price}</span>
            </button>
          </motion.li>
        ))}
        {results.length === 0 && <li className="sr-empty">Nothing found for “{q}”.</li>}
      </ul>
    </motion.div>
  )
}

/* ---------------- account ---------------- */

function AccountPanel({ onClose }) {
  return (
    <motion.aside
      className="drawer"
      initial={{ x: '100%', rotateY: -25, transformPerspective: 1200 }}
      animate={{ x: 0, rotateY: 0, transition: { duration: 0.6, ease } }}
      exit={{ x: '100%', transition: { duration: 0.35, ease } }}
      style={{ transformOrigin: '100% 50%' }}
    >
      <div className="drawer-head">
        <h3>account</h3>
        <button onClick={onClose} className="close" aria-label="Close">
          ×
        </button>
      </div>
      <div className="account-body">
        <p className="big">Welcome to roomie.</p>
        <p>
          Accounts are coming soon. You'll be able to track orders, save favourite pieces and get plant-care
          reminders.
        </p>
        <a href="#products" className="cart-cta full as-link" onClick={onClose}>
          keep shopping
        </a>
      </div>
    </motion.aside>
  )
}

/* ---------------- product modal ---------------- */

function ProductModal({ id, onClose }) {
  const { addToCart } = useStore()
  const p = getProduct(id)
  const [finish, setFinish] = useState(p.finishes[0])
  return (
    <motion.div className="modal-wrap" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div
        className="modal"
        role="dialog"
        aria-label={p.name}
        initial={{ opacity: 0, scale: 0.9, rotateX: 18, y: 40, transformPerspective: 1400 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0, transition: { duration: 0.6, ease } }}
        exit={{ opacity: 0, scale: 0.95, rotateX: -8, transition: { duration: 0.3 } }}
      >
        <button onClick={onClose} className="close modal-close" aria-label="Close">
          ×
        </button>
        <div className="modal-view">
          <Scene3D scene="product" instant poster={`/images/3d-${p.id}.webp`} id={p.id} finish={finish} bg="#f5f5f3" />
          <span className="drag-hint">drag to rotate</span>
        </div>
        <div className="modal-info">
          <p className="article">{p.article}</p>
          <h2>{p.name}</h2>
          <p className="modal-type">{p.type}</p>
          <p className="desc">{p.desc}</p>
          {p.finishes.length > 1 && (
            <>
              <p className="sizes-label">finish</p>
              <div className="sizes">
                {p.finishes.map((f) => (
                  <label key={f} className="radio">
                    <input type="radio" name="m-finish" checked={finish === f} onChange={() => setFinish(f)} />
                    <span className="dot" />
                    {FINISH_LABEL[f]}
                  </label>
                ))}
              </div>
            </>
          )}
          <button
            className="cart-cta"
            onClick={() => {
              addToCart(p.id, finish)
              onClose()
            }}
          >
            add to your cart — ${p.price}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------- toast ---------------- */

function Toast({ text }) {
  return (
    <motion.div
      className="toast"
      initial={{ opacity: 0, y: 40, rotateX: -60, transformPerspective: 600 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      {text}
    </motion.div>
  )
}

export default function Panels() {
  const { panel, setPanel, modal, setModal, toast } = useStore()
  const closePanel = () => setPanel(null)
  const closeModal = () => setModal(null)
  useEsc(closePanel, !!panel)
  useEsc(closeModal, !!modal)

  useEffect(() => {
    document.body.style.overflow = panel || modal ? 'hidden' : ''
  }, [panel, modal])

  return (
    <>
      <AnimatePresence>
        {(panel || modal) && <Backdrop key="bd" onClick={() => (modal ? closeModal() : closePanel())} />}
      </AnimatePresence>
      <AnimatePresence>
        {panel === 'cart' && <CartDrawer key="cart" onClose={closePanel} />}
        {panel === 'account' && <AccountPanel key="acc" onClose={closePanel} />}
        {panel === 'search' && <SearchOverlay key="search" onClose={closePanel} />}
      </AnimatePresence>
      <AnimatePresence>{modal && <ProductModal key={modal} id={modal} onClose={closeModal} />}</AnimatePresence>
      <AnimatePresence>{toast && <Toast key={toast} text={toast} />}</AnimatePresence>
    </>
  )
}
