import { AnimatePresence } from 'framer-motion'
import { StoreProvider, useStore } from './store'
import AISection from './components/AISection'
import Catalog from './components/Catalog'
import Collections from './components/Collections'
import CompareBar from './components/CompareBar'
import ComparePanel from './components/ComparePanel'
import Featured from './components/Featured'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import { FavoritesPanel, HistoryPanel } from './components/Panels'
import ProductSheet from './components/ProductSheet'
import ValueProps from './components/ValueProps'

function Shell() {
  const { openSlug, products, panel } = useStore()
  const sheet = openSlug ? products.find((p) => p.slug === openSlug) : undefined
  return (
    <>
      <a href="#catalogo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">Saltar al catálogo</a>
      <Navbar />
      <main>
        <Hero />
        <ValueProps />
        <Featured />
        <AISection />
        <Collections />
        <Catalog />
      </main>
      <Footer />
      <CompareBar />
      <AnimatePresence>{sheet && <ProductSheet key="sheet" p={sheet} />}</AnimatePresence>
      <AnimatePresence>
        {panel === 'favorites' && <FavoritesPanel key="fav" />}
        {panel === 'history' && <HistoryPanel key="his" />}
        {panel === 'compare' && <ComparePanel key="cmp" />}
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
