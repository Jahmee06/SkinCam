// Every call to the Flask backend goes through here.
export async function api(path, { method = 'GET', json, form } = {}) {
  const headers = { 'X-SkinCam': '1' }
  if (json) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(`/api${path}`, { method, headers, body: json ? JSON.stringify(json) : form })
  } catch {
    throw new Error("We can't reach SkinCam. Check your connection and try again.")
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Something broke on our side. Try again in a minute.')
  return data
}
