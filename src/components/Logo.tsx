interface LogoProps {
  light?: boolean
  compact?: boolean
}

export default function Logo({ light = false, compact = false }: LogoProps) {
  return (
    <div className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 44 44" role="img">
          <rect width="44" height="44" rx="13" fill={light ? 'rgba(255,255,255,.16)' : '#eaf7df'} />
          <path
            d="M11 27.5c7.5.8 15.2-4.2 18.8-14.6 2 8.2-1.2 18.6-11.6 20.2-3.6.6-6.9-1.3-7.2-5.6Z"
            fill={light ? '#b9f26b' : '#24904a'}
          />
          <path
            d="M12 32c3.6-6.4 8.6-10.9 15.2-15.3"
            stroke={light ? '#155a32' : '#eaf7df'}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M28.6 14.8c3 4.2 4.8 8.6 4.1 13.4 4.2-3.6 5.5-10.3 1.3-15.8-1.5 1.2-3.4 2-5.4 2.4Z"
            fill="#ff5a3c"
          />
        </svg>
      </span>
      {!compact && (
        <span className="brand-text">
          <span className="brand-name">
            Cabai<span>Pintar</span>
          </span>
          <span className="brand-tagline">APLIKASI BUDIDAYA CABAI</span>
        </span>
      )}
    </div>
  )
}
