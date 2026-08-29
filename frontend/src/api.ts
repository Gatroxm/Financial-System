export const get = async (url: string) => {
  const res = await fetch(url)
  return res.json()
}

export const post = async (url: string, body: unknown) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export const put = async (url: string, body: unknown) => {
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export const del = async (url: string) => {
  const res = await fetch(url, { method: 'DELETE' })
  return res.json()
}