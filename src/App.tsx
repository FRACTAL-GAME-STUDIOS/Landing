import { Hero } from './components/Hero'
import { SocialLinks } from './components/SocialLinks'
import { Stars } from './components/Stars'
import { StoreModal } from './components/store/StoreModal'
import { useStoreRoute } from './hooks/useStoreRoute'

export function App() {
  const { isOpen, close } = useStoreRoute()

  return (
    <>
      <Stars />
      <main className="container d-flex flex-column justify-content-center">
        <Hero />
        <SocialLinks />
      </main>
      {isOpen && <StoreModal onClose={close} />}
    </>
  )
}
