import * as yup from 'yup'

export const text = (label, max = 120) => yup.string().trim().max(max, `${label} must be ${max} characters or fewer`)
export const requiredText = (label, max) => text(label, max).required(`${label} is required`)
export const email = () => yup.string().trim().email('Enter a valid email').required('Email is required')
export const phone = () =>
  yup
    .string()
    .trim()
    .required('Phone is required')
    .matches(/^\+?[\d\s()-]{7,20}$/, 'Enter a valid phone number')
export const number = (label) =>
  yup
    .number()
    .transform((value, original) => (original === '' || original === null ? undefined : value))
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(0, `${label} cannot be negative`)
export const wholeNumber = (label, max = 100000) => number(label).integer(`${label} must be a whole number`).max(max, `${label} is too large`)
export const money = (label) =>
  number(label)
    .moreThan(0, `${label} must be more than 0`)
    .max(1e12, `${label} is too large`)
    .test('cents', `${label} can have at most 2 decimals`, (value) => value === undefined || Math.abs(Math.round(value * 100) / 100 - value) < 1e-9)
export const date = (label) => yup.string().required(`${label} is required`)
export const password = () => yup.string().required('Password is required').min(8, 'Use at least 8 characters')
export { yup }
