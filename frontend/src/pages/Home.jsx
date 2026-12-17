import { useRef } from 'react'
import { Link } from 'react-router-dom'

// A plain starting point. This page is yours to design: see docs/DESIGN.md.
export default function Home() {
  const photo = useRef(null)

  // Move the sharp circle to where the mouse or finger is.
  // Setting CSS variables moves it without React re-drawing the page each time.
  function showAt(x, y) {
    const box = photo.current.getBoundingClientRect()
    photo.current.style.setProperty('--x', `${x - box.left}px`)
    photo.current.style.setProperty('--y', `${y - box.top}px`)
    photo.current.style.setProperty('--r', '90px') // 90px across = a 180px circle
  }

  function hide() {
    photo.current.style.setProperty('--r', '0px')
  }

  return (
    <section className="home">
      <div className="home-text">
        <h1>Not sure what's on your skin? Take a photo.</h1>
        <p className="lead">SkinCam describes what it sees, what it could be, and how soon to have someone look at it.</p>
        <div className="actions">
          <Link className="btn" to="/scan">Scan a photo</Link>
          <Link className="btn quiet" to="/sample">See a sample report</Link>
        </div>
      </div>

      {/* Touch events here are passive in React, so they never stop the page scrolling. */}
      <div
        className="magnifier"
        ref={photo}
        onMouseMove={e => showAt(e.clientX, e.clientY)}
        onMouseLeave={hide}
        onTouchStart={e => showAt(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={e => showAt(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={hide}
      >
        <img className="blurred" src="/skin.jpg" alt="" aria-hidden="true" />
        <img className="sharp" src="/skin.jpg" alt="" aria-hidden="true" />
      </div>
    </section>
  )
}
