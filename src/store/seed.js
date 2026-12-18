import dayjs from 'dayjs'
import { emptyDb, save } from './db.js'

const day = (offset) => dayjs().add(offset, 'day').format('YYYY-MM-DD')
const at = (offset, time) => `${day(offset)}T${time}`

const AGENTS = [
  ['Sara Whitfield', 'sara@hearthdesk.example', '+1 555 0101', 'Riverton', 7, 'Active', 5],
  ['Daniel Osei', 'daniel@hearthdesk.example', '+1 555 0102', 'Lakeside', 5, 'Active', 8],
  ['Maya Lindqvist', 'maya@hearthdesk.example', '+1 555 0103', 'Riverton', 3, 'Active', 3],
  ['Omar Haddad', 'omar@hearthdesk.example', '+1 555 0104', 'Hillcrest', 9, 'Active', 4],
  ['Grace Tanaka', 'grace@hearthdesk.example', '+1 555 0105', 'Old Harbour', 2, 'On leave', 6],
]

// name, type, listing, price, beds, baths, sqft, address, city, agent index, features
const PROPERTIES = [
  ['Maple Court Residence', 'House', 'Sale', 485000, 4, 3, 2400, '14 Maple Court', 'Riverton', 0, ['Parking', 'Garden', 'Security']],
  ['Lakeview Villa', 'Villa', 'Sale', 920000, 6, 5, 4100, '3 Shoreline Drive', 'Lakeside', 1, ['Pool', 'Garden', 'Parking', 'Security']],
  ['Foundry Lofts 5B', 'Apartment', 'Rent', 26400, 2, 2, 1150, '88 Foundry Street', 'Riverton', 2, ['Elevator', 'Gym', 'Furnished']],
  ['Hillcrest Bungalow', 'Bungalow', 'Sale', 365000, 3, 2, 1800, '27 Ridge Road', 'Hillcrest', 3, ['Garden', 'Parking']],
  [
    'Harbour Point Penthouse',
    'Penthouse',
    'Sale',
    1250000,
    4,
    4,
    3300,
    '1 Harbour Point',
    'Old Harbour',
    4,
    ['Elevator', 'Balcony', 'Gym', 'Security'],
  ],
  ['Orchard Lane Cottage', 'House', 'Rent', 21600, 3, 1, 1350, '9 Orchard Lane', 'Hillcrest', 3, ['Garden', 'Parking']],
  ['Cedar Grove Villa', 'Villa', 'Sale', 780000, 5, 4, 3600, '41 Cedar Grove', 'Lakeside', 1, ['Pool', 'Parking', 'Backup power']],
  ['Station Quarter 12A', 'Apartment', 'Rent', 19200, 1, 1, 720, '12 Station Quarter', 'Riverton', 2, ['Elevator', 'Balcony']],
  ['Birchwood Family Home', 'House', 'Sale', 540000, 4, 3, 2750, '62 Birchwood Avenue', 'Riverton', 0, ['Garden', 'Parking', 'Balcony']],
  ['Quayside Terrace', 'House', 'Rent', 33600, 3, 2, 1900, '17 Quayside', 'Old Harbour', 0, ['Balcony', 'Furnished', 'Parking']],
]

// name, status, interest, budget, avatar number
const CUSTOMERS = [
  ['Noah Bennett', 'Client', 'House', 520000, 7],
  ['Amira Siddiqui', 'Client', 'Apartment', 30000, 10],
  ['Lucas Moreau', 'Under review', 'Villa', 950000, 2],
  ['Elena Petrova', 'Client', 'Bungalow', 400000, 9],
  ['Hassan Raza', 'Interested', 'House', 600000, 1],
  ['Chloe Martin', 'Lead', 'Apartment', 24000, 11],
  ['Victor Almeida', 'Client', 'House', 36000, 12],
  ['Priya Nair', 'Lead', 'Villa', 820000, null],
]

// property, customer, status, days ago, [[share of amount, status, days ago, method]]
const ORDERS = [
  [
    0,
    0,
    'Completed',
    150,
    [
      [0.2, 'Paid', 148, 'Bank transfer'],
      [0.8, 'Paid', 121, 'Bank transfer'],
    ],
  ],
  [
    3,
    3,
    'Completed',
    96,
    [
      [0.4, 'Paid', 92, 'Cheque'],
      [0.6, 'Paid', 58, 'Bank transfer'],
    ],
  ],
  [
    2,
    1,
    'Completed',
    64,
    [
      [0.5, 'Paid', 62, 'Card'],
      [0.25, 'Paid', 31, 'Card'],
      [0.25, 'Pending', 2, 'Card'],
    ],
  ],
  [7, 5, 'Cancelled', 45, [[0.1, 'Refunded', 44, 'Card']]],
  [9, 6, 'Completed', 34, [[0.5, 'Paid', 33, 'Bank transfer']]],
  [
    6,
    2,
    'Confirmed',
    12,
    [
      [0.1, 'Paid', 10, 'Bank transfer'],
      [0.2, 'Pending', 1, 'Bank transfer'],
    ],
  ],
  [8, 4, 'Pending', 3, []],
]

const REVIEWS = [
  [0, 0, 5, 'Published', 'Smooth from first visit to handover', 'Every document was ready on time and the house was exactly as described.', 110],
  [3, 3, 4, 'Published', 'Great home, quick process', 'Lovely garden and a fair price. The survey took a little longer than planned.', 50],
  [2, 1, 4, 'Pending', 'Good building and helpful team', 'The gym and lift are well kept. Moving in was easy.', 6],
  [9, 6, 3, 'Pending', 'Nice view, some repairs needed', 'Beautiful spot, but the balcony door needed fixing in the first week.', 2],
]

/** Builds the sample office through the normal save rules, so the demo data is always valid. */
export const createSeed = (settings) => {
  let db = emptyDb(settings)
  const add = (collection, input) => {
    const result = save(db, collection, input)
    db = result.db
    return result.record.id
  }

  const agents = AGENTS.map(([name, email, phone, city, experience, status, avatar]) =>
    add('agents', {
      name,
      email,
      phone,
      city,
      experience,
      status,
      image: `users/avatar-${avatar}.jpg`,
      bio: `${name.split(' ')[0]} looks after listings in ${city} and the surrounding area.`,
    }),
  )
  const properties = PROPERTIES.map(([name, type, listing, price, beds, baths, area, address, city, agent, features], i) =>
    add('properties', {
      name,
      type,
      listing,
      price,
      beds,
      baths,
      area,
      address,
      city,
      features,
      agentId: agents[agent],
      image: `properties/p-${i + 1}.jpg`,
      description: `${area.toLocaleString('en-US')} sq ft ${type.toLowerCase()} in ${city} with ${beds} bedroom${beds > 1 ? 's' : ''}. Comes with ${features.join(', ').toLowerCase()}.`,
    }),
  )
  const customers = CUSTOMERS.map(([name, status, interest, budget, avatar], i) =>
    add('customers', {
      name,
      status,
      interest,
      budget,
      email: `${name.toLowerCase().replace(' ', '.')}@mail.example`,
      phone: `+1 555 02${i + 10}`,
      city: ['Riverton', 'Lakeside', 'Hillcrest'][i % 3],
      image: avatar ? `users/avatar-${avatar}.jpg` : '',
      notes: '',
    }),
  )
  ORDERS.forEach(([property, customer, status, daysAgo, payments]) => {
    const amount = PROPERTIES[property][3]
    const orderId = add('orders', {
      propertyId: properties[property],
      customerId: customers[customer],
      agentId: agents[PROPERTIES[property][9]],
      amount,
      status,
      date: day(-daysAgo),
      notes: '',
    })
    payments.forEach(([share, paymentStatus, paidAgo, method]) =>
      add('transactions', { orderId, amount: Math.round(amount * share), status: paymentStatus, method, date: day(-paidAgo), notes: '' }),
    )
  })
  REVIEWS.forEach(([property, customer, rating, status, title, comment, daysAgo]) =>
    add('reviews', { propertyId: properties[property], customerId: customers[customer], rating, status, title, comment, date: day(-daysAgo) }),
  )
  add('events', { title: 'Viewing: Lakeview Villa', category: 'Viewing', start: at(1, '11:00'), end: at(1, '12:00'), notes: '' })
  add('events', { title: 'Weekly sales meeting', category: 'Meeting', start: at(2, '09:30'), end: at(2, '10:30'), notes: '' })
  add('events', { title: 'Cedar Grove contract signing', category: 'Signing', start: at(6, '14:00'), end: at(6, '15:00'), notes: '' })
  add('events', { title: 'Station Quarter photos due', category: 'Deadline', start: at(9, '17:00'), end: '', notes: '' })
  return db
}
