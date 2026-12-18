import { AGENT_STATUSES, CUSTOMER_STATUSES, PROPERTY_TYPES } from '@/config/options'
import { email, money, phone, requiredText, text, wholeNumber, yup } from '@/utils/schema'

const common = {
  name: requiredText('Name', 80),
  email: email(),
  phone: phone(),
  city: requiredText('City', 80),
  status: yup.string().required(),
  image: yup.string(),
}

/** Agents and customers share the same list, form and details screens; only these fields differ. */
export const PEOPLE = {
  agents: {
    title: 'Agents',
    one: 'agent',
    orderField: 'agentId',
    statuses: AGENT_STATUSES,
    schema: yup.object({ ...common, experience: wholeNumber('Experience', 80), bio: text('About', 1000) }),
    blank: { name: '', email: '', phone: '', city: '', status: 'Active', experience: 0, bio: '', image: '' },
    fields: () => [
      { name: 'experience', label: 'Years of experience', type: 'number', md: 12 },
      { name: 'bio', label: 'About', type: 'textarea', md: 12 },
    ],
    notesKey: 'bio',
  },
  customers: {
    title: 'Customers',
    one: 'customer',
    orderField: 'customerId',
    statuses: CUSTOMER_STATUSES,
    schema: yup.object({ ...common, interest: yup.string().required(), budget: money('Budget'), notes: text('Notes', 1000) }),
    blank: { name: '', email: '', phone: '', city: '', status: 'Lead', interest: 'House', budget: '', notes: '', image: '' },
    fields: (currency) => [
      { name: 'interest', label: 'Looking for', options: PROPERTY_TYPES, md: 6 },
      { name: 'budget', label: `Budget (${currency})`, type: 'number', md: 6 },
      { name: 'notes', label: 'Notes', type: 'textarea', md: 12 },
    ],
    notesKey: 'notes',
  },
}
