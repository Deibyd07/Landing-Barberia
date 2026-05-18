'use client'

import { useEffect, useState } from 'react'
import { Scissors } from '@phosphor-icons/react'

export default function Loader() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setHidden(true), 800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={`loader${hidden ? ' hidden' : ''}`}>
      <div className="loader-inner">
        <div className="loader-scissors">
          <Scissors size={48} weight="bold" />
        </div>
        <span className="loader-text">Next cut agency</span>
      </div>
    </div>
  )
}
