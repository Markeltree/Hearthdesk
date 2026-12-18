import dayjs from 'dayjs'
import { orderBalance } from './db.js'

const paidIn = (db, month) => db.transactions.filter((t) => t.status === 'Paid' && t.date.startsWith(month)).reduce((sum, t) => sum + t.amount, 0)

/** Money received per calendar month, oldest first, ending with the current month. */
export const monthlyIncome = (db, months, now = dayjs()) =>
  Array.from({ length: months }, (_, i) => {
    const month = now.startOf('month').subtract(months - 1 - i, 'month')
    return { label: month.format('MMM YYYY'), total: paidIn(db, month.format('YYYY-MM')) }
  })

export const overview = (db) => {
  const open = db.orders.filter((o) => o.status !== 'Cancelled')
  return {
    available: db.properties.filter((p) => p.status === 'Available').length,
    openOrders: db.orders.filter((o) => ['Pending', 'Confirmed'].includes(o.status)).length,
    collected: db.transactions.filter((t) => t.status === 'Paid').reduce((sum, t) => sum + t.amount, 0),
    outstanding: open.reduce((sum, o) => sum + orderBalance(db, o), 0),
  }
}

export const topAgents = (db, limit) =>
  db.agents
    .map((agent) => {
      const won = db.orders.filter((o) => o.agentId === agent.id && ['Completed', 'Ended'].includes(o.status))
      return { agent, deals: won.length, value: won.reduce((sum, o) => sum + o.amount, 0) }
    })
    .filter((row) => row.deals > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
