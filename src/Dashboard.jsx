import { useEffect } from 'react'
import shell from './legacy/shell.html?raw'
import './legacy/dashboard.css'

export default function Dashboard() {
  useEffect(() => {
    import('./legacy/dashboard.js')
  }, [])
  return <div dangerouslySetInnerHTML={{ __html: shell }} />
}
