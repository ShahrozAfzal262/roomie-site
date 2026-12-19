import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct } from './data/products'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('roomie-cart')) ?? []
    } catch {
      return []
    }
  })
  const [panel, setPanel] = useState(null) // 'cart' | 'search' | 'account' | null
  const [modal, setModal] = useState(null) // product id
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem('roomie-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const addToCart = useCallback((id, finish) => {
    setCart((c) => {
      const i = c.findIndex((x) => x.id === id && x.finish === finish)
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x))
      return [...c, { id, finish, qty: 1 }]
    })
    setToast(`${getProduct(id)?.name ?? id} added to your cart`)
  }, [])

  const setQty = useCallback((index, qty) => {
    setCart((c) => (qty <= 0 ? c.filter((_, i) => i !== index) : c.map((x, i) => (i === index ? { ...x, qty } : x))))
  }, [])

  const value = useMemo(
    () => ({
      cart,
      cartCount: cart.reduce((n, x) => n + x.qty, 0),
      cartTotal: cart.reduce((n, x) => n + x.qty * (getProduct(x.id)?.price ?? 0), 0),
      addToCart,
      setQty,
      panel,
      setPanel,
      modal,
      setModal,
      toast,
    }),
    [cart, addToCart, setQty, panel, modal, toast],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
