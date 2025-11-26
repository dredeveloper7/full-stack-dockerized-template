import type { NextApiRequest, NextApiResponse } from 'next'

interface HealthResponse {
  status: string
  timestamp: string
  service: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<HealthResponse | { error: string }>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get backend URL from environment variable, fallback to default
    const backendUrl = process.env.BACKEND_URL || 'http://backend:8000'
    
    const response = await fetch(`${backendUrl}/api/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const data: HealthResponse = await response.json()
    res.status(200).json(data)
  } catch (error) {
    console.error('Error fetching health from backend:', error)
    res.status(503).json({
      error: error instanceof Error ? error.message : 'Failed to connect to backend',
    })
  }
}

