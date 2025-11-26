export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Welcome to AdKing</h1>
      <p>This is the Next.js frontend application.</p>
      <p>
        <a href="/health" style={{ color: '#0070f3', textDecoration: 'underline' }}>
          Check Health Status
        </a>
      </p>
    </div>
  )
}

