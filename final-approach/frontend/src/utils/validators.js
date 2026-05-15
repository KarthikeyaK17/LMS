export function validateLeadForm(data) {
  const errors = {}

  if (!data.name?.trim())
    errors.name = 'Full name is required.'
  else if (data.name.trim().length < 2)
    errors.name = 'Name must be at least 2 characters.'

  if (!data.email?.trim())
    errors.email = 'Email address is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = 'Please enter a valid email address.'

  if (data.phone && !/^[\d\s+\-().]{7,20}$/.test(data.phone))
    errors.phone = 'Phone number format is invalid.'

  if (!data.business_type)
    errors.business_type = 'Business type is required.'

  if (!data.message?.trim())
    errors.message = 'Inquiry message is required.'
  else if (data.message.trim().length < 10)
    errors.message = 'Message must be at least 10 characters.'

  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}
