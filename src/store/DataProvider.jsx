import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { emptyDb, remove, save } from './db.js'
import { createSeed } from './seed.js'
import { onKeyChanged, readKey, updateKey } from './storage'

const KEY = 'data'
const DEFAULT_SETTINGS = { company: 'Hearthdesk Realty', currency: 'USD' }
const DataContext = createContext(null)

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside DataProvider')
  return context
}

export const DataProvider = ({ children }) => {
  const [db, setDb] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    updateKey(KEY, (current) => current ?? createSeed(DEFAULT_SETTINGS))
      .then(setDb)
      .catch(setError)
    return onKeyChanged(KEY, () => readKey(KEY).then(setDb).catch(setError))
  }, [])

  const actions = useMemo(() => {
    // The stored copy is the source of truth: the screen updates only once the write succeeded.
    const change = async (fn) => setDb(await updateKey(KEY, fn))
    return {
      saveRecord: async (collection, input) => {
        let saved
        await change((current) => {
          const result = save(current, collection, input)
          saved = result.record
          return result.db
        })
        return saved
      },
      removeRecord: (collection, id) => change((current) => remove(current, collection, id)),
      updateSettings: (settings) => change((current) => ({ ...current, settings: { ...current.settings, ...settings } })),
      replaceAll: (next) => change(() => next),
      loadDemo: () => change((current) => createSeed(current.settings)),
      clearAll: () => change((current) => emptyDb(current.settings)),
    }
  }, [])

  const value = useMemo(() => ({ db, ...actions }), [db, actions])

  if (error) {
    return (
      <div className="p-5 text-center">
        <h4>Could not open browser storage</h4>
        <p className="text-muted mb-0">This app saves its data in your browser. Allow site data for this page, then reload it.</p>
      </div>
    )
  }
  if (!db) return null
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
