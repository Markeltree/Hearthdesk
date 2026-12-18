import { BRAND } from '@/config/brand'

const Logo = ({ className = '' }) => (
  <span className={`brand-logo ${className}`}>
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden>
      <rect width="32" height="32" rx="8" className="brand-logo-tile" />
      <path d="M7 15.5 16 8l9 7.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 17v7h11v-7M10.5 20.5h11" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="brand-logo-text">{BRAND.name}</span>
  </span>
)
export default Logo
