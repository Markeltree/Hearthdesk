/** Tiny key-value wrapper over IndexedDB, which (unlike localStorage) has room for photos. */
const DB_NAME = 'hearthdesk'
const STORE = 'kv'
let connection

const open = () => {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return connection
}

export const readKey = async (key) => {
  const db = await open()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(key)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(DB_NAME)

/** Reads, changes and writes one key in a single transaction, so two tabs cannot overwrite each other. */
export const updateKey = async (key, change) => {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    let next
    let failure
    const request = store.get(key)
    request.onsuccess = () => {
      try {
        next = change(request.result)
        store.put(next, key)
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
    tx.oncomplete = () => {
      channel?.postMessage(key)
      resolve(next)
    }
    tx.onabort = () => reject(failure ?? tx.error ?? new Error('The browser could not save your change.'))
  })
}

export const onKeyChanged = (key, callback) => {
  const listener = (event) => event.data === key && callback()
  channel?.addEventListener('message', listener)
  return () => channel?.removeEventListener('message', listener)
}
