import dayjs from 'dayjs'

export const formatMoney = (amount, currency, { compact = false } = {}) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact || Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: compact ? 1 : 2,
  }).format(amount)
export const formatNumber = (value) => new Intl.NumberFormat('en-US').format(value)
export const formatDate = (value) => (value ? dayjs(value).format('D MMM YYYY') : '—')
export const today = () => dayjs().format('YYYY-MM-DD')
