import { STATUS_COLORS } from '@/config/options'

const StatusBadge = ({ value, solid = false }) => {
  const color = STATUS_COLORS[value] ?? 'secondary'
  return <span className={`badge py-1 px-2 fs-12 ${solid ? `bg-${color} text-white` : `bg-${color}-subtle text-${color}-emphasis`}`}>{value}</span>
}
export default StatusBadge
