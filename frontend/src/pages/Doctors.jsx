import DoctorSearch from '../parts/DoctorSearch.jsx'

export default function Doctors({ doctorProps }) {
  return (
    <section className="page">
      <h1>Find a dermatologist</h1>
      <p className="lead">Real doctors from the national provider registry. U.S. only.</p>
      <DoctorSearch {...doctorProps} />
    </section>
  )
}
