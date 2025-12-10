import { useState } from 'react'
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function ListingsSearch() {
  const [formData, setFormData] = useState({
    borough: '',
    price_lower: 0,
    price_higher: 1000000,
    room_type: 'ENTIRE',
    accommodates_bound: 0,
    availability_bound: 0
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'room_type' ? value : (name === 'borough' ? value : Number(value))
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const params = new URLSearchParams();
      params.append('borough', formData.borough);
      if (formData.price_lower !== 0) params.append('price_lower', formData.price_lower);
      if (formData.price_higher !== 1000000) params.append('price_higher', formData.price_higher);
      if (formData.room_type !== 'ENTIRE') params.append('room_type', formData.room_type);
      if (formData.accommodates_bound !== 0) params.append('accommodates_bound', formData.accommodates_bound);
      if (formData.availability_bound !== 0) params.append('availability_bound', formData.availability_bound);

      const response = await fetchWithAuth(`${API_BASE}/listings/search?${params.toString()}`);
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
      <h1>GET /listings/search</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label>
            Borough (required):
            <input
              type="text"
              name="borough"
              value={formData.borough}
              onChange={handleChange}
              required
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Price Lower:
            <input
              type="number"
              name="price_lower"
              value={formData.price_lower}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Price Higher:
            <input
              type="number"
              name="price_higher"
              value={formData.price_higher}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Room Type:
            <select
              name="room_type"
              value={formData.room_type}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            >
              <option value="ENTIRE">ENTIRE</option>
              <option value="PRIVATE">PRIVATE</option>
              <option value="SHARED">SHARED</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Accommodates Bound:
            <input
              type="number"
              name="accommodates_bound"
              value={formData.accommodates_bound}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Availability Bound:
            <input
              type="number"
              name="availability_bound"
              value={formData.availability_bound}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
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

export default ListingsSearch;

