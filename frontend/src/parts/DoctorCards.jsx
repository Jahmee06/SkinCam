import { useEffect, useRef, useState } from 'react'

function Details({ doctor, saved, onSave, onClose }) {
  const dialog = useRef()
  const place = `${doctor.address}, ${doctor.city}, ${doctor.state} ${doctor.zip}`
  // showModal() keeps keyboard focus inside the window and lets Escape close it.
  useEffect(() => { dialog.current.showModal() }, [])
  return (
    <dialog ref={dialog} aria-labelledby="doctor-name" onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className="details">
        <button className="close" onClick={() => dialog.current.close()} aria-label="Close">×</button>
        <h2 id="doctor-name">{doctor.name}{doctor.credential && `, ${doctor.credential}`}</h2>
        <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer">{place}</a></p>
        <h3>Ask when you call</h3>
        <ul>
          <li>Are you taking new patients?</li>
          <li>Do you accept my insurance?</li>
          <li>When is your next opening?</li>
        </ul>
        <div className="actions">
          {doctor.phone && <a className="btn" href={`tel:${doctor.phone}`}>Call {doctor.phone}</a>}
          <button className="btn quiet" onClick={() => onSave(doctor)}>{saved ? 'Remove from saved' : 'Save doctor'}</button>
        </div>
      </div>
    </dialog>
  )
}

export default function DoctorCards({ doctors, savedDoctors, onSave }) {
  const [open, setOpen] = useState(null)
  const isSaved = (d) => savedDoctors.some((s) => s.npi === d.npi)
  return (
    <>
      <ul className="cards">
        {doctors.map((d) => (
          <li key={d.npi} className="card">
            <h3>{d.name}{d.credential && `, ${d.credential}`}</h3>
            <p>{d.address}<br />{d.city}, {d.state} {d.zip}</p>
            <div className="actions">
              <button className="btn small" onClick={() => setOpen(d)} aria-label={`See details for ${d.name}`}>See details</button>
              <button className={`btn small quiet ${isSaved(d) ? 'on' : ''}`} aria-pressed={isSaved(d)} onClick={() => onSave(d)} aria-label={`Save ${d.name}`}>{isSaved(d) ? 'Saved' : 'Save'}</button>
            </div>
          </li>
        ))}
      </ul>
      {open && <Details doctor={open} saved={isSaved(open)} onSave={onSave} onClose={() => setOpen(null)} />}
    </>
  )
}
