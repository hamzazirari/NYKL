import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import Background from './components/Background'
import './styles/global.css'
import './styles/home.css'

function Home() {
  const [opened, setOpened] = useState(false)
  const landingRef = useRef(null)
  const surpriseRef = useRef(null)

  const openSurprise = () => {
    if (opened) return
    setOpened(true)
    const tl = gsap.timeline({ delay: 0.05 })
    tl.to(landingRef.current, {
      opacity: 0,
      y: -24,
      scale: 0.96,
      filter: 'blur(8px)',
      duration: 0.7,
      ease: 'power2.inOut',
      onComplete: () => { if (landingRef.current) landingRef.current.style.display = 'none' }
    })
    tl.fromTo(surpriseRef.current,
      { autoAlpha: 0, scale: 0.88 },
      { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(1.35)' },
      '-=0.15'
    )
    tl.fromTo(surpriseRef.current.querySelector('.year-message'),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' },
      '-=0.65'
    )
  }

  useEffect(() => {
    gsap.fromTo(landingRef.current, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power3.out' })
  }, [])

  return (
    <main className="home-page">
      <Background density={76} />
      <section ref={landingRef} className="landing" aria-label="New Year surprise">
        <div className="landing-orbit" aria-hidden="true" />
        <p className="eyebrow">A little midnight moment</p>
        <h1>For Kawtar</h1>
        <button className="surprise-button" onClick={openSurprise}>
          <span>Open Your Surprise</span>
          <span className="button-sparkle" aria-hidden="true">✨</span>
        </button>
      </section>

      <section ref={surpriseRef} className="surprise" aria-live="polite">
        <div className="firework firework-one" aria-hidden="true" />
        <div className="firework firework-two" aria-hidden="true" />
        <h2 className="year-message">Happy New Year Kawtar ❤️</h2>
        <div className="mystery-card" role="note">
          <span className="card-rule" aria-hidden="true" />
          <p>There is a letter for you... if you want to see it and read it, reply on WhatsApp with this emoji <strong>✅</strong></p>
        </div>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Home />)
