import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Background from '../components/Background'

export default function LetterPage() {
  const [opened, setOpened] = useState(false)
  const [audioAvailable, setAudioAvailable] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioError, setAudioError] = useState('')
  const stageRef = useRef(null)
  const envelopeRef = useRef(null)
  const flapRef = useRef(null)
  const paperRef = useRef(null)
  const contentRef = useRef(null)
  const ambientAudioRef = useRef(null)

  const setAmbientPlayback = (shouldPlay) => {
    const audio = ambientAudioRef.current
    if (!audio) return

    const playback = shouldPlay ? audio.context.resume() : audio.context.suspend()
    playback.then(() => {
      setAudioPlaying(shouldPlay)
      setAudioError('')
    }).catch((error) => {
      console.error(`Unable to ${shouldPlay ? 'resume' : 'pause'} ambient audio`, error)
      setAudioError('Ambient sound could not be played in this browser.')
      setAudioPlaying(false)
    })
  }

  const startAmbientAudio = () => {
    if (!ambientAudioRef.current) {
      if (typeof window.AudioContext === 'undefined') {
        setAudioError('Ambient sound is not supported in this browser.')
        return
      }

      let context
      try {
        context = new window.AudioContext()
        const filter = context.createBiquadFilter()
        const masterGain = context.createGain()
        const notes = [
          [261.63, 329.63, 392, 523.25],
          [220, 261.63, 329.63, 440],
          [174.61, 261.63, 349.23, 440],
          [196, 293.66, 392, 493.88]
        ]
        const voices = notes[0].map((frequency, index) => {
          const oscillator = context.createOscillator()
          const voiceGain = context.createGain()
          oscillator.type = 'sine'
          oscillator.frequency.value = frequency
          voiceGain.gain.value = [0.32, 0.2, 0.14, 0.09][index]
          oscillator.connect(voiceGain)
          voiceGain.connect(filter)
          oscillator.start()
          return oscillator
        })
        const lfo = context.createOscillator()
        const lfoGain = context.createGain()
        filter.type = 'lowpass'
        filter.frequency.value = 1800
        masterGain.gain.setValueAtTime(0, context.currentTime)
        masterGain.gain.setTargetAtTime(0.22, context.currentTime, 0.8)
        lfo.frequency.value = 0.08
        lfoGain.gain.value = 0.025
        lfo.connect(lfoGain)
        lfoGain.connect(masterGain.gain)
        filter.connect(masterGain)
        masterGain.connect(context.destination)
        lfo.start()

        let chordIndex = 0
        const timerId = window.setInterval(() => {
          chordIndex = (chordIndex + 1) % notes.length
          voices.forEach((voice, index) => {
            voice.frequency.setTargetAtTime(notes[chordIndex][index], context.currentTime, 2.5)
          })
        }, 12000)
        const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46]
        let melodyIndex = 0
        const melodyTimerId = window.setInterval(() => {
          if (context.state !== 'running') return

          const now = context.currentTime
          const oscillator = context.createOscillator()
          const envelope = context.createGain()
          oscillator.frequency.value = melody[melodyIndex]
          melodyIndex = (melodyIndex + 1) % melody.length
          envelope.gain.setValueAtTime(0.0001, now)
          envelope.gain.exponentialRampToValueAtTime(0.16, now + 0.06)
          envelope.gain.exponentialRampToValueAtTime(0.0001, now + 1.4)
          oscillator.connect(envelope)
          envelope.connect(filter)
          oscillator.start(now)
          oscillator.stop(now + 1.45)
        }, 1800)

        ambientAudioRef.current = { context, voices, lfo, timerId, melodyTimerId }
        setAudioAvailable(true)
      } catch (error) {
        if (context) {
          context.close().catch((closeError) => {
            console.error('Unable to close ambient audio after initialization failed', closeError)
          })
        }
        console.error('Unable to create ambient audio', error)
        setAudioError('Ambient sound could not be initialized.')
        return
      }
    }

    setAmbientPlayback(true)
  }

  useEffect(() => () => {
    const audio = ambientAudioRef.current
    if (!audio) return

    window.clearInterval(audio.timerId)
    window.clearInterval(audio.melodyTimerId)
    audio.voices.forEach((voice) => voice.stop())
    audio.lfo.stop()
    audio.context.close().catch((error) => {
      console.error('Unable to close ambient audio', error)
    })
  }, [])

  const openEnvelope = () => {
    if (opened) return
    setOpened(true)
    startAmbientAudio()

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
      {opened && audioAvailable && (
        <div className="audio-controls">
          <span>Ambient sound</span>
          <button type="button" onClick={() => setAmbientPlayback(!audioPlaying)} aria-pressed={audioPlaying}>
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
