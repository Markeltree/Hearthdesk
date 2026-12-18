import { formatMoney } from '@/utils/format'
import { useData } from './DataProvider'

const useMoney = () => {
  const { currency } = useData().db.settings
  return (amount, options) => formatMoney(amount, currency, options)
}
export default useMoney
