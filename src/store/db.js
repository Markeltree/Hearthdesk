/**
 * Pure business rules. Every function takes the current database object and returns
 * a new one, or throws a RuleError whose message can be shown to the user.
 */
export const SCHEMA_VERSION = 1
export const COLLECTIONS = ['properties', 'agents', 'customers', 'orders', 'transactions', 'reviews', 'events']

export class RuleError extends Error {}

const ACTIVE_ORDER = ['Pending', 'Confirmed', 'Completed']

export const newId = () => crypto.randomUUID()
export const findById = (list, id) => list.find((item) => item.id === id)

const nextNumber = (list, prefix) => {
  const highest = list.reduce((max, item) => Math.max(max, Number(item.number?.split('-')[1]) || 0), 1000)
  return `${prefix}-${highest + 1}`
}

const sumCents = (items) => items.reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100
const paymentsOf = (db, orderId, statuses) => db.transactions.filter((t) => t.orderId === orderId && statuses.includes(t.status))

export const orderPaid = (db, orderId) => sumCents(paymentsOf(db, orderId, ['Paid']))
export const orderBalance = (db, order) => Math.round((order.amount - orderPaid(db, order.id)) * 100) / 100

/** A property's status always follows its orders, so the two can never disagree. */
export const propertyStatus = (db, propertyId) => {
  const order = db.orders.find((o) => o.propertyId === propertyId && ACTIVE_ORDER.includes(o.status))
  if (!order) return 'Available'
  if (order.status !== 'Completed') return 'Reserved'
  return order.type === 'Rent' ? 'Rented' : 'Sold'
}

const withStatuses = (db) => ({
  ...db,
  properties: db.properties.map((property) => {
    const status = propertyStatus(db, property.id)
    return property.status === status ? property : { ...property, status }
  }),
})

const requireRef = (list, id, label) => {
  const found = findById(list, id)
  if (!found) throw new RuleError(`Select a valid ${label}.`)
  return found
}

const checkUniqueEmail = (list, record, label) => {
  const email = record.email.trim().toLowerCase()
  if (list.some((item) => item.id !== record.id && item.email.toLowerCase() === email)) {
    throw new RuleError(`Another ${label} already uses this email.`)
  }
}

const prepare = {
  properties(db, record) {
    if (record.agentId) requireRef(db.agents, record.agentId, 'agent')
    const order = db.orders.find((o) => o.propertyId === record.id && ACTIVE_ORDER.includes(o.status))
    if (order && order.type !== record.listing) {
      throw new RuleError(`This property has an active ${order.type.toLowerCase()} order (${order.number}), so its listing type cannot change.`)
    }
    return record
  },
  agents(db, record) {
    checkUniqueEmail(db.agents, record, 'agent')
    return record
  },
  customers(db, record) {
    checkUniqueEmail(db.customers, record, 'customer')
    return record
  },
  orders(db, record) {
    const property = requireRef(db.properties, record.propertyId, 'property')
    requireRef(db.customers, record.customerId, 'customer')
    requireRef(db.agents, record.agentId, 'agent')
    const previous = findById(db.orders, record.id)
    const keepsType = previous?.propertyId === record.propertyId && (ACTIVE_ORDER.includes(previous.status) || !ACTIVE_ORDER.includes(record.status))
    const type = keepsType ? previous.type : property.listing
    if (record.status === 'Ended' && type !== 'Rent') throw new RuleError('Only rental orders can be marked as ended.')
    if (ACTIVE_ORDER.includes(record.status)) {
      const clash = db.orders.find((o) => o.id !== record.id && o.propertyId === record.propertyId && ACTIVE_ORDER.includes(o.status))
      if (clash) throw new RuleError(`${property.name} already has an active order (${clash.number}).`)
    }
    const committed = sumCents(paymentsOf(db, record.id, ['Paid', 'Pending']))
    if (record.amount < committed)
      throw new RuleError(`The amount cannot be less than the ${committed.toLocaleString('en-US')} already paid or pending.`)
    return { ...record, type, number: record.number ?? nextNumber(db.orders, 'ORD') }
  },
  transactions(db, record) {
    const order = requireRef(db.orders, record.orderId, 'order')
    const others = { ...db, transactions: db.transactions.filter((t) => t.id !== record.id) }
    const committed = sumCents(paymentsOf(others, order.id, ['Paid', 'Pending']))
    const remaining = Math.round((order.amount - committed) * 100) / 100
    if (['Paid', 'Pending'].includes(record.status) && record.amount > remaining) {
      throw new RuleError(`${order.number} has only ${remaining.toLocaleString('en-US')} left to collect.`)
    }
    return { ...record, number: record.number ?? nextNumber(db.transactions, 'INV') }
  },
  reviews(db, record) {
    requireRef(db.properties, record.propertyId, 'property')
    requireRef(db.customers, record.customerId, 'customer')
    return record
  },
  events(db, record) {
    if (record.end && record.end <= record.start) throw new RuleError('The end must be after the start.')
    return record
  },
}

export const save = (db, collection, input) => {
  const existing = input.id ? findById(db[collection], input.id) : undefined
  if (input.id && !existing) throw new RuleError('This record no longer exists.')
  const now = new Date().toISOString()
  const draft = existing ? { ...existing, ...input, updatedAt: now } : { ...input, id: newId(), createdAt: now }
  const record = prepare[collection](db, draft)
  const list = existing ? db[collection].map((item) => (item.id === record.id ? record : item)) : [record, ...db[collection]]
  return { db: withStatuses({ ...db, [collection]: list }), record }
}

const BLOCKED_BY_ORDERS = { properties: 'propertyId', agents: 'agentId', customers: 'customerId' }

export const remove = (db, collection, id) => {
  const orderKey = BLOCKED_BY_ORDERS[collection]
  if (orderKey) {
    const count = db.orders.filter((o) => o[orderKey] === id).length
    if (count)
      throw new RuleError(`This record is used by ${count} order${count > 1 ? 's' : ''}. Delete ${count > 1 ? 'those orders' : 'that order'} first.`)
  }
  if (collection === 'orders' && db.transactions.some((t) => t.orderId === id)) {
    throw new RuleError('This order has payments recorded. Cancel the order instead, or delete its payments first.')
  }
  const next = { ...db, [collection]: db[collection].filter((item) => item.id !== id) }
  if (collection === 'agents') next.properties = db.properties.map((p) => (p.agentId === id ? { ...p, agentId: '' } : p))
  if (collection === 'properties') next.reviews = db.reviews.filter((r) => r.propertyId !== id)
  if (collection === 'customers') next.reviews = db.reviews.filter((r) => r.customerId !== id)
  return withStatuses(next)
}

const isText = (value) => typeof value === 'string' && value.length > 0
const isMoney = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0
const SHAPE = {
  properties: (r) => [r.name, r.listing, r.type, r.city, r.address].every(isText) && isMoney(r.price) && Array.isArray(r.features),
  agents: (r) => isText(r.name) && isText(r.email),
  customers: (r) => isText(r.name) && isText(r.email),
  orders: (r) => [r.number, r.date, r.status, r.type].every(isText) && isMoney(r.amount),
  transactions: (r) => [r.number, r.date, r.status].every(isText) && isMoney(r.amount),
  reviews: (r) => [r.status, r.title, r.date].every(isText) && typeof r.rating === 'number',
  events: (r) => isText(r.title) && isText(r.start),
}

/** Checks a backup file before it is allowed to replace the current data. */
export const parseBackup = (text, currencies) => {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new RuleError('This file is not valid JSON.')
  }
  if (data?.version !== SCHEMA_VERSION || !currencies.includes(data.settings?.currency) || COLLECTIONS.some((name) => !Array.isArray(data[name]))) {
    throw new RuleError('This file is not a backup from this app.')
  }
  for (const name of COLLECTIONS) {
    if (data[name].some((record) => !record || !isText(record.id) || !SHAPE[name](record))) {
      throw new RuleError(`The backup has damaged records in "${name}".`)
    }
  }
  const has = (name, id) => data[name].some((item) => item.id === id)
  const linked =
    data.orders.every((o) => has('properties', o.propertyId) && has('customers', o.customerId) && has('agents', o.agentId)) &&
    data.transactions.every((t) => has('orders', t.orderId)) &&
    data.reviews.every((r) => has('properties', r.propertyId) && has('customers', r.customerId))
  if (!linked) throw new RuleError('The backup has records that point to missing data.')
  return withStatuses({ ...emptyDb(data.settings), ...Object.fromEntries(COLLECTIONS.map((name) => [name, data[name]])) })
}

export const emptyDb = (settings) => ({
  version: SCHEMA_VERSION,
  settings,
  ...Object.fromEntries(COLLECTIONS.map((name) => [name, []])),
})
