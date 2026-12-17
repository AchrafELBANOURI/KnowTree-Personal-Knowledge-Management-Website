import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface Credentials {
  username: string
  password: string
}
export interface CurrentUser {
  username: string
  authorities: string[]
}
interface AuthState {
  credentials: Credentials | null
  currentUser: CurrentUser | null
}

const initialState: AuthState = { credentials: null, currentUser: null }
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setIdentity(state, action: PayloadAction<{ credentials: Credentials; currentUser: CurrentUser }>) {
      state.credentials = action.payload.credentials
      state.currentUser = action.payload.currentUser
    },
    clearIdentity(state) {
      state.credentials = null
      state.currentUser = null
    },
  },
})

export const { setIdentity, clearIdentity } = authSlice.actions
export default authSlice.reducer
