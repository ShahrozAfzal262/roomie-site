import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { ArrowIcon } from './Icons'
import { FlipWord } from './Motion'
import { useStore } from '../store'
import { FINISH_LABEL, getProduct } from '../data/products'

const description =
  'From they fine john he give of rich he. They age and draw mrs like. Improving end distrusts may instantly was household applauded incommode.'

const ease = [0.22, 1, 0.36, 1]
const up = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
})

/** Mouse position across the window, -1..1, smoothed. */
function useMouse() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  useEffect(() => {
    const fn = (e) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', fn)
    return () => window.removeEventListener('pointermove', fn)
  }, [mx, my])
  const spring = { stiffness: 60, damping: 18, mass: 0.8 }
  return [useSpring(mx, spring), useSpring(my, spring)]
}

export default function Hero() {
  const { addToCart } = useStore()
  const product = getProduct('indoo')
  const [finish, setFinish] = useState('black')
  const [mx, my] = useMouse()

  // the whole stage turns slightly in 3D; layers shift by depth
  const rotY = useTransform(mx, [-1, 1], [-7, 7])
  const rotX = useTransform(my, [-1, 1], [5, -5])
  const plantsX = useTransform(mx, [-1, 1], [-14, 14])
  const plantsY = useTransform(my, [-1, 1], [-6, 6])
  const hangX = useTransform(mx, [-1, 1], [-34, 34])
  const hangY = useTransform(my, [-1, 1], [-16, 16])
  const markX = useTransform(mx, [-1, 1], [18, -18])

  return (
    <section className="hero">
      <div className="hero-text">
        <div className="title-wrap">
          <FlipWord text="indoo" delay={0.15} />
          <motion.span className="designer" {...up(0.7)}>
            Designed by AR Shakir
          </motion.span>
        </div>

        <motion.p className="article" {...up(0.55)}>
          {product.article}
        </motion.p>
        <motion.p className="desc" {...up(0.65)}>
          {description}
        </motion.p>

        <motion.p className="sizes-label" {...up(0.75)}>
          sizes
        </motion.p>
        <motion.div className="sizes" {...up(0.8)}>
          {product.finishes.map((opt) => (
            <label key={opt} className="radio">
              <input type="radio" name="finish" value={opt} checked={finish === opt} onChange={() => setFinish(opt)} />
              <span className="dot" />
              {FINISH_LABEL[opt]}
            </label>
          ))}
        </motion.div>

        <motion.hr {...up(0.85)} />

        <motion.button
          className="cart-cta"
          onClick={() => addToCart('indoo', finish)}
          {...up(0.95)}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.97 }}
        >
          add to your cart — ${product.price}
        </motion.button>
      </div>

      <motion.div className="stage" style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1600 }}>
        <div className="stage-glow" />

        <motion.div className="layer hanging-layer" style={{ x: hangX, y: hangY }}>
          <motion.img
            className="hanging"
            src="/images/hanging.webp"
            alt="Two hanging glass terrariums with air plants"
            initial={{ y: -260, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.6, delay: 0.3, type: 'spring', stiffness: 40, damping: 9 }}
          />
        </motion.div>

        <motion.div className="layer plants-layer" style={{ x: plantsX, y: plantsY }}>
          <motion.img
            className="plants"
            src="/images/plants.webp"
            alt="Potted plants in a black and a ribbed stone planter"
            initial={{ y: 120, opacity: 0, scale: 0.94 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.2, ease }}
          />
        </motion.div>

        <motion.div className="side-note" {...up(1.2)}>
          <p className="article">{product.article}</p>
          <p className="desc">{description}</p>
          <a href="#about" className="learn-more">
            Learn More <ArrowIcon />
          </a>
        </motion.div>
      </motion.div>

      <motion.span className="watermark" aria-hidden="true" style={{ x: markX, rotate: 180 }}>
        roomie
      </motion.span>
    </section>
  )
}
