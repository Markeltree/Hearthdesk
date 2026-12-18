import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { RuleError, newId } from '@/store/db'
import { onKeyChanged, readKey, updateKey } from '@/store/storage'
import { hashPassword, verifyPassword } from './password'

/**
 * Accounts live in this browser only. That keeps the app usable without a server, but it is
 * not real access control: replace these functions with API calls when a backend is added.
 */
const KEY = 'accounts'
const SESSION_KEY = 'hearthdesk-session'
export const DEMO_LOGIN = { email: 'demo@hearthdesk.example', password: 'demo1234' }

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

const normalize = (email) => email.trim().toLowerCase()
const readSession = () => sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY)
const EMAIL_TAKEN = 'An account with this email already exists.'

const addAccount = async ({ name, email, password }) => {
  const account = { id: newId(), name: name.trim(), email: normalize(email), image: '', ...(await hashPassword(password)) }
  await updateKey(KEY, (accounts = []) => {
    if (accounts.some((a) => a.email === account.email)) throw new RuleError(EMAIL_TAKEN)
    return [...accounts, account]
  })
  return account
}

export const AuthProvider = ({ children }) => {
  const [accounts, setAccounts] = useState(null)
  const [userId, setUserId] = useState(readSession)

  useEffect(() => {
    const load = async () => setAccounts((await readKey(KEY)) ?? [])
    const start = async () => {
      // A second tab (or React strict mode) may have just created it, which is fine.
      if (!(await readKey(KEY))) await addAccount({ name: 'Demo Manager', ...DEMO_LOGIN }).catch(() => {})
      await load()
    }
    start().catch(() => setAccounts([]))
    return onKeyChanged(KEY, load)
  }, [])

  const actions = useMemo(() => {
    const startSession = (id, remember) => {
      const store = remember ? localStorage : sessionStorage
      store.setItem(SESSION_KEY, id)
      setUserId(id)
    }
    return {
      signOut: () => {
        localStorage.removeItem(SESSION_KEY)
        sessionStorage.removeItem(SESSION_KEY)
        setUserId(null)
      },
      signIn: async ({ email, password, remember }) => {
        const account = ((await readKey(KEY)) ?? []).find((a) => a.email === normalize(email))
        if (!account || !(await verifyPassword(password, account))) throw new RuleError('Email or password is incorrect.')
        setAccounts(await readKey(KEY))
        startSession(account.id, remember)
      },
      signUp: async (input) => {
        const account = await addAccount(input)
        setAccounts(await readKey(KEY))
        startSession(account.id, false)
      },
      updateProfile: async ({ name, email, image }) => {
        const next = await updateKey(KEY, (list) => {
          if (list.some((a) => a.id !== userId && a.email === normalize(email))) throw new RuleError(EMAIL_TAKEN)
          return list.map((a) => (a.id === userId ? { ...a, name: name.trim(), email: normalize(email), image } : a))
        })
        setAccounts(next)
      },
      changePassword: async ({ current, next }) => {
        const account = (await readKey(KEY)).find((a) => a.id === userId)
        if (!(await verifyPassword(current, account))) throw new RuleError('Your current password is incorrect.')
        const secret = await hashPassword(next)
        setAccounts(await updateKey(KEY, (list) => list.map((a) => (a.id === userId ? { ...a, ...secret } : a))))
      },
    }
  }, [userId])

  const value = useMemo(() => {
    const account = accounts?.find((a) => a.id === userId)
    return { user: account && { id: account.id, name: account.name, email: account.email, image: account.image }, ...actions }
  }, [accounts, userId, actions])

  if (!accounts) return null
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
