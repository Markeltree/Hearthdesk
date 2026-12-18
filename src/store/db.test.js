import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { emptyDb, findById, orderBalance, parseBackup, remove, save } from './db.js'
import { createSeed } from './seed.js'
import { toCsv } from '../utils/files.js'

const throws = (fn, text) => assert.throws(fn, (error) => error.message.includes(text))

let db
let ids
const add = (collection, input) => {
  const result = save(db, collection, input)
  db = result.db
  return result.record
}
const status = () => findById(db.properties, ids.property).status
const order = (extra) => ({
  propertyId: ids.property,
  customerId: ids.customer,
  agentId: ids.agent,
  amount: 1000,
  date: '2026-01-01',
  status: 'Pending',
  ...extra,
})

beforeEach(() => {
  db = emptyDb({ currency: 'USD' })
  ids = {}
  ids.agent = add('agents', { name: 'A', email: 'a@x.test' }).id
  ids.customer = add('customers', { name: 'C', email: 'c@x.test' }).id
  ids.property = add('properties', { name: 'P', listing: 'Sale', price: 1000, agentId: ids.agent }).id
})

describe('orders', () => {
  it('drive the property status', () => {
    assert.equal(status(), 'Available')
    const { id, number } = add('orders', order())
    assert.equal(number, 'ORD-1001')
    assert.equal(status(), 'Reserved')
    add('orders', { id, status: 'Completed' })
    assert.equal(status(), 'Sold')
    add('orders', { id, status: 'Cancelled' })
    assert.equal(status(), 'Available')
  })
  it('allow only one active order per property', () => {
    add('orders', order())
    throws(() => add('orders', order()), 'already has an active order')
  })
  it('only rentals can end, which frees the property', () => {
    const sale = add('orders', order())
    throws(() => add('orders', { id: sale.id, status: 'Ended' }), 'Only rental')
    add('orders', { id: sale.id, status: 'Cancelled' })
    add('properties', { id: ids.property, listing: 'Rent' })
    const rent = add('orders', order({ status: 'Completed' }))
    assert.equal(status(), 'Rented')
    add('orders', { id: rent.id, status: 'Ended' })
    assert.equal(status(), 'Available')
  })
  it('lock the listing type while active', () => {
    add('orders', order())
    throws(() => add('properties', { id: ids.property, listing: 'Rent' }), 'listing type cannot change')
  })
})

describe('payments', () => {
  it('cannot exceed the order amount, counting pending ones', () => {
    const { id } = add('orders', order())
    const pay = (amount, s = 'Paid') => add('transactions', { orderId: id, amount, status: s, date: '2026-01-02' })
    pay(600)
    const pending = pay(300, 'Pending')
    throws(() => pay(200), 'only 100 left')
    throws(() => add('orders', { id, amount: 700 }), 'already paid or pending')
    assert.equal(orderBalance(db, findById(db.orders, id)), 400)
    add('transactions', { id: pending.id, status: 'Paid' })
    assert.equal(orderBalance(db, findById(db.orders, id)), 100)
  })
})

describe('deleting', () => {
  it('is blocked while orders or payments depend on the record', () => {
    const { id } = add('orders', order())
    throws(() => remove(db, 'customers', ids.customer), 'used by 1 order')
    add('transactions', { orderId: id, amount: 10, status: 'Paid', date: '2026-01-02' })
    throws(() => remove(db, 'orders', id), 'payments recorded')
  })
  it('cleans up loose links', () => {
    add('reviews', { propertyId: ids.property, customerId: ids.customer, rating: 5, status: 'Pending', date: '2026-01-02' })
    db = remove(db, 'agents', ids.agent)
    assert.equal(findById(db.properties, ids.property).agentId, '')
    db = remove(db, 'properties', ids.property)
    assert.equal(db.reviews.length, 0)
  })
})

it('rejects duplicate emails, ignoring case', () => {
  throws(() => add('customers', { name: 'D', email: 'C@X.test' }), 'already uses this email')
})

describe('backup', () => {
  const parse = (data) => parseBackup(JSON.stringify(data), ['USD'])
  it('round-trips the demo data', () => {
    const seed = createSeed({ currency: 'USD' })
    assert.deepEqual(parse(seed), seed)
  })
  it('rejects foreign, damaged and unlinked files', () => {
    const seed = createSeed({ currency: 'USD' })
    throws(() => parseBackup('nope', ['USD']), 'not valid JSON')
    throws(() => parse({}), 'not a backup')
    throws(() => parse({ ...seed, settings: { currency: 'ZZ' } }), 'not a backup')
    throws(() => parse({ ...seed, customers: [] }), 'missing data')
    throws(() => parse({ ...seed, agents: [{ id: '1' }] }), 'damaged')
  })
})

it('escapes CSV cells and neutralises formulas', () => {
  assert.equal(toCsv([{ label: 'Name', value: (r) => r.n }], [{ n: 'a,"b"' }, { n: '=1+1' }, { n: -5 }]), 'Name\r\n"a,""b"""\r\n\'=1+1\r\n-5')
})
