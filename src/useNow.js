import { useEffect, useState } from 'react'

// Re-renders every minute so an open tab rolls over to the next day on its own.
export default function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}
