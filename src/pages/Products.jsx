import Section from '../components/Section'
import { Reveal } from '../components/Motion'
import { products, FINISH_LABEL } from '../data/products'
import { useStore } from '../store'

export default function Products() {
  const { addToCart, setModal } = useStore()

  return (
    <Section
      id="products"
      eyebrow="the collection"
      title="Products"
      below={
        <div className="product-row">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08} className="product">
              <button className="product-view" onClick={() => setModal(p.id)} aria-label={`View ${p.name} in 3D`}>
                <img src={`/images/3d-${p.id}.webp`} alt={p.name} width="600" height="750" decoding="async" />
              </button>
              <div className="product-line">
                <h3>{p.name}</h3>
                <span className="price">${p.price}</span>
              </div>
              <p className="product-type">
                {p.type} · {p.finishes.map((f) => FINISH_LABEL[f]).join(' / ')}
              </p>
              <button className="link-btn" onClick={() => addToCart(p.id, p.finishes[0])}>
                add to cart
              </button>
            </Reveal>
          ))}
        </div>
      }
    >
      <p>
        Planters, plants and glass terrariums — made by hand and shipped alive. Click any piece to turn it around in
        3D.
      </p>
    </Section>
  )
}
