import { Icon as Iconify } from '@iconify/react'

const Icon = ({ name, size = 18, className = '' }) => (
  <Iconify icon={name} width={size} height={size} className={`flex-shrink-0 ${className}`} aria-hidden />
)
export default Icon
