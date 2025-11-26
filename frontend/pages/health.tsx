import { useState, useEffect } from 'react'

interface HealthResponse {
  status: string
  timestamp: string
  service: string
}

export default function Health() {
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        setLoading(true)
        // Call backend health endpoint through Caddy proxy
        const response = await fetch('/api/health')
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data: HealthResponse = await response.json()
        setBackendHealth(data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        setBackendHealth(null)
      } finally {
        setLoading(false)
      }
    }

    fetchHealth()
    // Refresh every 5 seconds
    const interval = setInterval(fetchHealth, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Health Check Status</h1>
      
      <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Frontend Status</h2>
        <p style={{ color: '#22c55e', fontWeight: 'bold' }}>✓ Healthy</p>
        <p>Next.js application is running</p>
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>Backend Status</h2>
        {loading && <p>Loading...</p>}
        {error && (
          <div>
            <p style={{ color: '#ef4444', fontWeight: 'bold' }}>✗ Error</p>
            <p style={{ color: '#ef4444' }}>{error}</p>
          </div>
        )}
        {backendHealth && (
          <div>
            <p style={{ color: '#22c55e', fontWeight: 'bold' }}>✓ {backendHealth.status}</p>
            <p><strong>Service:</strong> {backendHealth.service}</p>
            <p><strong>Timestamp:</strong> {backendHealth.timestamp}</p>
          </div>
        )}
      </div>

      <div style={{ marginTop: '2rem' }}>
        <a href="/" style={{ color: '#0070f3', textDecoration: 'underline' }}>
          ← Back to Home
        </a>
      </div>
    </div>
  )
}

