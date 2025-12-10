import { useState } from 'react'
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function CrimesSearch() {
  const [formData, setFormData] = useState({
    borough_id: '',
    start_date: '2025-01-01',
    end_date: '2025-12-31',
    offense_level: 'FELONY',
    crime_status: 'COMPLETED'
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const params = new URLSearchParams();
      params.append('borough_id', formData.borough_id);
      if (formData.start_date !== '2025-01-01') params.append('start_date', formData.start_date);
      if (formData.end_date !== '2025-12-31') params.append('end_date', formData.end_date);
      if (formData.offense_level !== 'FELONY') params.append('offense_level', formData.offense_level);
      if (formData.crime_status !== 'COMPLETED') params.append('crime_status', formData.crime_status);

      const response = await fetchWithAuth(`${API_BASE}/crimes/search?${params.toString()}`);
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
      <h1>GET /crimes/search</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label>
            Borough ID (required):
            <input
              type="text"
              name="borough_id"
              value={formData.borough_id}
              onChange={handleChange}
              required
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Start Date:
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            End Date:
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            />
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Offense Level:
            <select
              name="offense_level"
              value={formData.offense_level}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            >
              <option value="FELONY">FELONY</option>
              <option value="MISDEMEANOR">MISDEMEANOR</option>
              <option value="VIOLATION">VIOLATION</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Crime Status:
            <select
              name="crime_status"
              value={formData.crime_status}
              onChange={handleChange}
              style={{ marginLeft: '10px', padding: '5px' }}
            >
              <option value="COMPLETED">COMPLETED</option>
              <option value="ATTEMPTED">ATTEMPTED</option>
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

export default CrimesSearch;

