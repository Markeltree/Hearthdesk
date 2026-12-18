export const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Penthouse', 'Bungalow', 'Office', 'Shop', 'Plot']
export const LISTING_TYPES = ['Sale', 'Rent']
export const PROPERTY_STATUSES = ['Available', 'Reserved', 'Sold', 'Rented']
export const FEATURES = ['Parking', 'Balcony', 'Garden', 'Pool', 'Gym', 'Security', 'Elevator', 'Furnished', 'Backup power']
export const AGENT_STATUSES = ['Active', 'On leave', 'Inactive']
export const CUSTOMER_STATUSES = ['Lead', 'Interested', 'Under review', 'Client']
export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Ended', 'Cancelled']
export const PAYMENT_METHODS = ['Bank transfer', 'Card', 'Cash', 'Cheque']
export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Failed', 'Refunded']
export const REVIEW_STATUSES = ['Pending', 'Published', 'Hidden']
export const EVENT_CATEGORIES = [
  { value: 'Viewing', color: 'primary' },
  { value: 'Meeting', color: 'info' },
  { value: 'Signing', color: 'success' },
  { value: 'Deadline', color: 'danger' },
]
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'AED', 'SAR', 'INR']

export const STATUS_COLORS = {
  Available: 'success',
  Reserved: 'warning',
  Sold: 'danger',
  Rented: 'info',
  Active: 'success',
  'On leave': 'warning',
  Inactive: 'secondary',
  Lead: 'secondary',
  Interested: 'info',
  'Under review': 'warning',
  Client: 'success',
  Pending: 'warning',
  Confirmed: 'info',
  Completed: 'success',
  Ended: 'secondary',
  Cancelled: 'danger',
  Paid: 'success',
  Failed: 'danger',
  Refunded: 'secondary',
  Published: 'success',
  Hidden: 'secondary',
  Sale: 'primary',
  Rent: 'info',
}
