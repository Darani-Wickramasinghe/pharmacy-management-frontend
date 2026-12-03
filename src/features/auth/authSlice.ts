import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { LoginResponse, Role } from '../../types'

const STORAGE_KEY = 'pharmacy-auth'

interface AuthState {
  token: string | null
  username: string | null
  role: Role | null
}

function load(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as AuthState
  } catch {
    // ignore corrupt storage
  }
  return { token: null, username: null, role: null }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: load(),
  reducers: {
    loggedIn(state, action: PayloadAction<LoginResponse>) {
      state.token = action.payload.token
      state.username = action.payload.username
      state.role = action.payload.role.toUpperCase() as Role
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    },
    loggedOut(state) {
      state.token = null
      state.username = null
      state.role = null
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})

export const { loggedIn, loggedOut } = authSlice.actions
export default authSlice.reducer
