import { Link } from 'react-router-dom'

function Directory() {
  return (
    <div>
      <h1>API Endpoint Directory</h1>
      <p>Test the available API endpoints:</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-start' }}>
        <Link to="/listings/search">
          <button>GET /listings/search</button>
        </Link>
        <Link to="/crimes/search">
          <button>GET /crimes/search</button>
        </Link>
        <Link to="/boroughs/crime-stats">
          <button>GET /boroughs/crime-stats</button>
        </Link>
        <Link to="/neighborhoods/pricing">
          <button>GET /neighborhoods/pricing</button>
        </Link>
        <Link to="/neighborhoods/safety-ranking">
          <button>GET /neighborhoods/safety-ranking</button>
        </Link>
        <Link to="/hosts/profile">
          <button>GET /hosts/:host_id/profile</button>
        </Link>
        <Link to="/listings/safety-score">
          <button>GET /listings/safety-score</button>
        </Link>
        <Link to="/investment/top">
          <button>GET /investment/top</button>
        </Link>
      </div>
    </div>
  )
}

export default Directory
