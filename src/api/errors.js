export function apiErrorMessage(error, fallback) {
  const data = error?.response?.data
  const messages = [data?.error?.message, data?.error, data?.message]
  return messages.find(value => typeof value === 'string' && value.trim()) || fallback
}
