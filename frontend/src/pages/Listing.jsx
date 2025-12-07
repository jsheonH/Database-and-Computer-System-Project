import { useParams } from 'react-router-dom'

function Listing() {
  const { id } = useParams()

  return (
    <div>
      <h1>Listing {id}</h1>
      <p>Placeholder for listing details.</p>
    </div>
  )
}

export default Listing
