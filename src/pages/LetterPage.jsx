import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Background from '../components/Background'

export default function LetterPage() {
  const [opened, setOpened] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioError, setAudioError] = useState('')
  const stageRef = useRef(null)
  const envelopeRef = useRef(null)
  const flapRef = useRef(null)
  const paperRef = useRef(null)
  const contentRef = useRef(null)
  const audioRef = useRef(null)
  const userPausedAudioRef = useRef(false)
  const resumeTimerRef = useRef(null)

  const playBackgroundAudio = () => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = 0.5
    audio.play().then(() => {
      setAudioPlaying(true)
      setAudioError('')
    }).catch((error) => {
      console.error('Unable to play the letter background MP3', error)
      setAudioError('Background music could not be played. Use Play to try again.')
      setAudioPlaying(false)
    })
  }

  const toggleBackgroundAudio = () => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      userPausedAudioRef.current = false
      playBackgroundAudio()
    } else {
      userPausedAudioRef.current = true
      window.clearTimeout(resumeTimerRef.current)
      audio.pause()
    }
  }

  const handleBackgroundPause = () => {
    setAudioPlaying(false)
    const audio = audioRef.current
    if (!opened || userPausedAudioRef.current || !audio || audio.ended || document.visibilityState !== 'visible') return

    window.clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = window.setTimeout(() => {
      const currentAudio = audioRef.current
      if (
        document.visibilityState === 'visible'
        && !userPausedAudioRef.current
        && currentAudio?.paused
        && !currentAudio.ended
      ) {
        playBackgroundAudio()
      }
    }, 350)
  }

  useEffect(() => {
    if (!opened) return undefined

    const resumeVisibleAudio = () => {
      const audio = audioRef.current
      if (
        document.visibilityState === 'visible'
        && !userPausedAudioRef.current
        && audio?.paused
        && !audio.ended
      ) {
        playBackgroundAudio()
      }
    }

    document.addEventListener('visibilitychange', resumeVisibleAudio)
    return () => {
      document.removeEventListener('visibilitychange', resumeVisibleAudio)
      window.clearTimeout(resumeTimerRef.current)
    }
  }, [opened])

  const openEnvelope = () => {
    if (opened) return
    setOpened(true)
    playBackgroundAudio()

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const envelope = envelopeRef.current
    const stage = stageRef.current
    const paper = paperRef.current
    const flap = flapRef.current
    const content = contentRef.current
    const mobile = window.matchMedia('(max-width: 640px)').matches
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })

    tl.to(stage, { backgroundColor: 'rgba(2, 8, 18, .42)', duration: reduced ? 0.01 : 0.3 })
    tl.to(envelope, {
      y: mobile ? -54 : -68,
      scale: mobile ? 1.03 : 1.08,
      filter: 'drop-shadow(0 35px 30px rgba(0,0,0,.58))',
      duration: reduced ? 0.01 : 0.45,
      ease: 'power3.out'
    })
    tl.to(flap, {
      rotateX: -178,
      z: 2,
      duration: reduced ? 0.01 : 0.55,
      ease: 'power2.inOut'
    }, '-=0.15')
    tl.to(paper, {
      autoAlpha: 1,
      y: mobile ? -115 : -150,
      scale: 0.72,
      duration: reduced ? 0.01 : 0.55,
      ease: 'power3.out'
    }, '-=0.2')
    tl.to(paper, {
      width: mobile ? 'calc(100vw - 28px)' : 690,
      height: 'auto',
      y: 0,
      rotateX: 0,
      rotateZ: 0,
      borderRadius: '4px',
      duration: reduced ? 0.01 : 0.7,
      ease: 'power1.inOut'
    })
    tl.to(paper, {
      boxShadow: '0 28px 55px rgba(0,0,0,.48), inset 0 0 70px rgba(89,49,20,.16)',
      duration: reduced ? 0.01 : 0.25
    }, '-=0.25')
    tl.to(content, {
      autoAlpha: 1,
      y: 0,
      duration: reduced ? 0.01 : 0.45,
      ease: 'power2.out'
    })
    tl.call(() => {
      stage.classList.add('letter-revealed')
      paper.classList.add('unfolded')
      gsap.set(paper, { clearProps: 'transform,width,height,boxShadow,visibility,opacity' })
      gsap.set(content, { clearProps: 'transform,visibility,opacity' })
    })
  }

  return (
    <main ref={stageRef} className={`letter-page ${opened ? 'is-opened' : ''}`}>
      <Background density={90} colorful />
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/letter-background.mp3`}
        preload="none"
        loop
        onPlay={() => setAudioPlaying(true)}
        onPause={handleBackgroundPause}
      />
      {opened && (
        <div className="audio-controls">
          <span>Background music</span>
          <button type="button" onClick={toggleBackgroundAudio} aria-pressed={audioPlaying}>
            {audioPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
      )}
      {audioError && <p className="audio-status" role="status">{audioError}</p>}
      <div className="letter-stage">
        <div ref={envelopeRef} className="envelope-wrap" onClick={openEnvelope} role="button" tabIndex={opened ? -1 : 0} aria-label="Open the letter" onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') openEnvelope()
        }}>
          <div className="envelope">
            <div className="envelope-back" />
            <div ref={flapRef} className="envelope-flap">
              <div className="flap-lining" />
            </div>
            <div className="envelope-front">
              <div className="fold fold-left" />
              <div className="fold fold-right" />
              <div className="fold fold-bottom" />
            </div>
            <div className="wax-seal" aria-hidden="true"><span>K</span></div>
          </div>
          <p className="envelope-title">My Letter</p>
          <span className="open-hint" aria-hidden="true">Tap to open</span>
        </div>

        <article ref={paperRef} className="letter-paper" aria-label="Personal letter">
          <div ref={contentRef} className="letter-content">
            <p>First of all, Happy New Year to you! I wish you all the happiness and everything you dream of in this new year.</p>
            <p>I don't really know what to write, so I'm just going to write whatever is on my mind. As this new year begins, I just want to tell you to keep doing your best. Don't forget that I'm here for you and everyone who cares about you is by your side too just keep in mind you have to know who really cares about you and who doesn't !. Never forget how worthy and special you are, even when no one says it out loud, and especially during the hard days you might go through. You are stronger than you think, and you deserve nothing but the best.</p>
            <p>I hope this year gives you plenty of reasons to smile without even realizing it.</p>
            <p>Take things one step at a time, and never be too hard on yourself.</p>
            <p>You deserve quiet mornings, genuine laughs, and moments that feel completely peaceful.</p>
            <p>Just keep being the amazing person you are no pressure, no rushing, just at your own pace.</p>
            <p>Another thing keep that smile on your face all the time. I like it a lot, and you know the rest because I've told you a bunch of times.</p>
            <p>There are certain people who make the world a better place just by being in it... and you are definitely one of those people.</p>
            <p className="letter-postscript">Eyes are just eyes, hta katl9a jouj 3inin kaykhaliwk tebtassem kol merra katshouf fihum.</p>
          </div>
        </article>
      </div>
    </main>
  )
}
