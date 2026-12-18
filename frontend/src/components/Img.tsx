import { useState } from 'react'

export default function Img({ src, alt, name, className = '' }: { src: string; alt: string; name: string; className?: string }) {
  const [bad, setBad] = useState(false)
  if (bad)
    return (
      <div className={`${className} grid place-items-center bg-gradient-to-br from-mist to-lichen font-display text-6xl font-extrabold text-ink/20`}>
        {name[0]}
      </div>
    )
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={className} />
}
