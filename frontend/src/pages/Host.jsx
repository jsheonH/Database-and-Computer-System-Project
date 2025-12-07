import { useParams } from 'react-router-dom'

function Host() {
  const { id } = useParams()

  return (
    <div>
      <h1>Host {id}</h1>
      <p>Placeholder for host profile.</p>
    </div>
  )
}

export default Host
