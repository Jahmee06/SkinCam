import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { api } from './api.js'
import Auth from './pages/Auth.jsx'
import Doctors from './pages/Doctors.jsx'
import Home from './pages/Home.jsx'
import Privacy from './pages/Privacy.jsx'
import Result from './pages/Result.jsx'
import Saved from './pages/Saved.jsx'
import Scan from './pages/Scan.jsx'

const TITLES = {
  '/scan': 'Scan a photo', '/doctors': 'Find a dermatologist', '/saved': 'Saved',
  '/login': 'Log in', '/signup': 'Create an account', '/sample': 'Sample report', '/privacy': 'Privacy',
}

export default function App() {
  // undefined = still checking, null = signed out
  const [user, setUser] = useState(undefined)
  // The photo stays in this browser tab so the result page can show it. The server never stores it.
  const [photo, setPhoto] = useState(null)
  const [zip, setZip] = useState('')
  const [savedDoctors, setSavedDoctors] = useState([])
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    api('/auth/me').then((data) => setUser(data.user)).catch(() => setUser(null))
  }, [])
  useEffect(() => {
    setSavedDoctors([])
    if (user) api('/doctors/saved').then((data) => setSavedDoctors(data.doctors)).catch(() => {})
  }, [user])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = TITLES[pathname] ? `${TITLES[pathname]} | SkinCam` : 'SkinCam'
  }, [pathname])

  async function logOut() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch (error) {
      window.alert(error.message)
      return
    }
    // A full reload clears everything this person had on screen.
    window.location.assign('/')
  }

  async function toggleDoctor(doctor) {
    if (!user) return navigate('/signup')
    const isSaved = savedDoctors.some((d) => d.npi === doctor.npi)
    try {
      if (isSaved) await api(`/doctors/saved/${doctor.npi}`, { method: 'DELETE' })
      else await api('/doctors/saved', { method: 'POST', json: doctor })
      setSavedDoctors((all) => isSaved ? all.filter((d) => d.npi !== doctor.npi) : [doctor, ...all])
    } catch (error) {
      window.alert(error.message)
    }
  }

  const doctorProps = { zip, setZip, savedDoctors, onSave: toggleDoctor }
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <Link to="/" className="logo">Skin<em>Cam</em></Link>
        <nav aria-label="Main">
          <NavLink to="/scan">Scan</NavLink>
          <NavLink to="/doctors">Doctors</NavLink>
          {user && <NavLink to="/saved">Saved</NavLink>}
          {user === null && <NavLink to="/login">Log in</NavLink>}
        </nav>
      </header>
      <main id="main">
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scan" element={<Scan setPhoto={setPhoto} />} />
        <Route path="/scans/:id" element={<Result key="scan" photo={photo} user={user} doctorProps={doctorProps} />} />
        <Route path="/sample" element={<Result key="sample" sample doctorProps={doctorProps} />} />
        <Route path="/doctors" element={<Doctors doctorProps={doctorProps} />} />
        <Route path="/saved" element={<Saved user={user} logOut={logOut} savedDoctors={savedDoctors} onSave={toggleDoctor} />} />
        <Route path="/login" element={<Auth key="login" setUser={setUser} />} />
        <Route path="/signup" element={<Auth key="signup" signup setUser={setUser} />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={
          <section className="page narrow">
            <h1>This page doesn't exist</h1>
            <p><Link to="/">Go to the home page</Link></p>
          </section>
        } />
      </Routes>
      </main>
      <footer>
        <p>SkinCam gives general information, not a diagnosis. In an emergency, call your local emergency number.</p>
        <Link to="/privacy">Privacy</Link>
      </footer>
    </>
  )
}
