import { useEffect } from 'react'
import { StoreProvider } from './store'
import Header from './components/Header'
import Footer from './components/Footer'
import Panels from './components/Panels'
import Sidebar from './components/Sidebar'
import Hero from './components/Hero'
import About from './components/About'
import Products from './pages/Products'
import Story from './pages/Story'
import Manufacturing from './pages/Manufacturing'
import Packaging from './pages/Packaging'
import Help from './pages/Help'
import './App.css'

export default function App() {
  // open links like /#products at the right section
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), 60)
    return () => clearTimeout(t)
  }, [])

  return (
    <StoreProvider>
      <div className="site">
        <Header />
        <main>
          <div className="main" id="top">
            <Sidebar />
            <Hero />
          </div>
          <About />
          <Products />
          <Story />
          <Manufacturing />
          <Packaging />
          <Help />
        </main>
        <Footer />
        <Panels />
      </div>
    </StoreProvider>
  )
}
