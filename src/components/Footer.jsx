import { useState } from 'react'
import { ArrowIcon } from './Icons'
import { SOCIAL } from './Sidebar'
import { useStore } from '../store'

const columns = [
  {
    title: 'shop',
    links: [
      ['indoor plants', '#products'],
      ['hanging terrariums', '#products'],
      ['planters', '#products'],
      ['materials', '#material'],
    ],
  },
  {
    title: 'company',
    links: [
      ['story', '#story'],
      ['manufacturing', '#manufacturing'],
      ['packaging', '#packaging'],
    ],
  },
  {
    title: 'help',
    links: [
      ['shipping', '#help'],
      ['returns', '#help'],
      ['plant care', '#help'],
      ['contact', '#help'],
    ],
  },
]

export default function Footer() {
  const { setPanel } = useStore()
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)

  const subscribe = (e) => {
    e.preventDefault()
    if (email.trim()) setJoined(true)
  }

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <a href="#top" className="logo">
            roomie<sup>TM</sup>
          </a>
          <p>Calm, natural pieces for modern homes.</p>
        </div>

        {columns.map((col) => (
          <div key={col.title} className="footer-col">
            <h4>{col.title}</h4>
            <ul>
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="footer-col newsletter">
          <h4>newsletter</h4>
          {joined ? (
            <p className="joined">Thanks — you're on the list.</p>
          ) : (
            <form onSubmit={subscribe}>
              <input
                type="email"
                placeholder="your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" aria-label="Subscribe">
                <ArrowIcon />
              </button>
            </form>
          )}
          <button className="footer-cart" onClick={() => setPanel('cart')}>
            view your cart
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} roomie. All rights reserved.</span>
        <div className="footer-social">
          {SOCIAL.map(([label, href, name]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={name}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
