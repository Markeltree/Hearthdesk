import { useCallback, useState } from 'react'
import { toast } from 'react-toastify'
import { RuleError } from '@/store/db'

/** Runs an async change once at a time and reports the outcome. Resolves to true when it worked. */
const useAction = () => {
  const [busy, setBusy] = useState(false)
  const run = useCallback(async (task, success) => {
    setBusy(true)
    try {
      await task()
      if (success) toast.success(success)
      return true
    } catch (error) {
      if (!(error instanceof RuleError)) console.error(error)
      toast.error(error instanceof RuleError ? error.message : 'Your change was not saved. The browser may be out of storage space.')
      return false
    } finally {
      setBusy(false)
    }
  }, [])
  return { busy, run }
}
export default useAction
