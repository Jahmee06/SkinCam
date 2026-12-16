import { Link } from 'react-router-dom'

// A plain starting point. This page is yours to design: see docs/DESIGN.md.
export default function Home() {
  return (
    <section className="home">
      <h1>Not sure what's on your skin? Take a photo.</h1>
      <p className="lead">SkinCam describes what it sees, what it could be, and how soon to have someone look at it.</p>
      <div className="actions">
        <Link className="btn" to="/scan">Scan a photo</Link>
        <Link className="btn quiet" to="/sample">See a sample report</Link>
      </div>
    </section>
  )
}
