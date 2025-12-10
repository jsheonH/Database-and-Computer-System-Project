import { useState } from 'react'
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function NeighborhoodSafetyRanking() {
  const [formData, setFormData] = useState({
    limit: 10,
    order: 'safest'
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'order' ? value : Number(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const params = new URLSearchParams();
      if (formData.limit !== 10) params.append('limit', formData.limit);
      if (formData.order !== 'safest') params.append('order', formData.order);

      const response = await fetchWithAuth(`${API_BASE}/neighborhoods/safety-ranking?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>GET /neighborhoods/safety-ranking</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label>
            Limit:
            <input
              type="number"
              name="limit"
              value={formData.limit}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Order:
            <select
              name="order"
              value={formData.order}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            >
              <option value="safest">safest</option>
              <option value="least_safe">least_safe</option>
            </select>
          </label>
        </div>

        <button type="submit" disabled={loading} style={{ padding: '10px 20px', marginTop: '10px' }}>
          {loading ? 'Loading...' : 'Search'}
        </button>
      </form>

      {error && (
        <div style={{ color: 'red', marginBottom: '20px' }}>
          Error: {error}
        </div>
      )}

      {results && (
        <div>
          <h2>Results ({results.length} items)</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {results.map((item, index) => (
              <li key={index} style={{ 
                border: '1px solid #ccc', 
                marginBottom: '10px', 
                padding: '10px',
                borderRadius: '5px'
              }}>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(item, null, 2)}
                </pre>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default NeighborhoodSafetyRanking;


