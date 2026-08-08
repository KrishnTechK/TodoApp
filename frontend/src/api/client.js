// Frontend API client for the existing FastAPI backend.
// Backend is NOT changed. Vite proxies /api -> http://127.0.0.1:8001.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

function getToken() {
  return localStorage.getItem('access_token')
}

async function request(path, { method = 'GET', body, auth = false, params } = {}) {
  let url = `${BASE_URL}${path}`

  if (params) {
    const query = new URLSearchParams(params).toString()
    url += `?${query}`
  }

  const headers = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })

  let data = null
  const contentType = res.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    try {
      data = await res.json()
    } catch {
      data = null
    }
  } else {
    try {
      data = await res.text()
    } catch {
      data = null
    }
  }

  if (!res.ok) {
    const message =
      data?.detail ||
      data?.message ||
      (typeof data === 'string' && data) ||
      `Request failed with status ${res.status}`

    throw new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    )
  }

  return data
}

// AUTH
export const adminCreateUser = (payload) =>
  request('/auth/admin/create-user', {
    method: 'POST',
    body: payload,
    auth: true
  })

export const registerUser = (payload) =>
  request('/auth/register', {
    method: 'POST',
    body: payload
  })

export const verifyOtp = (payload) =>
  request('/auth/verify-otp', {
    method: 'POST',
    body: payload
  })

export const loginUser = (payload) =>
  request('/auth/login', {
    method: 'POST',
    body: payload
  })

export const resendOtp = (email) =>
  request('/auth/resend-otp', {
    method: 'POST',
    params: { email }
  })

export const resetPassword = (payload) =>
  request('/auth/reset-password', {
    method: 'POST',
    body: payload,
    auth: true
  })

export const forgotPassword = (payload) =>
  request('/auth/forgot-password', {
    method: 'POST',
    body: payload
  })

export const resetPasswordViaLink = (id, payload) =>
  request(`/auth/reset_pswd/${id}`, {
    method: 'POST',
    body: payload
  })

// TODOS
export const getTodos = () =>
  request('/todos/', {
    method: 'GET',
    auth: true
  })

export const createTodo = (payload) =>
  request('/todos/', {
    method: 'POST',
    body: payload,
    auth: true
  })
