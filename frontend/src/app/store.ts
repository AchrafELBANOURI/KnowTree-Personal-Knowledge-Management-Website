import { configureStore } from '@reduxjs/toolkit'
import preferencesReducer from '../features/preferences/preferencesSlice'
import authReducer from '../features/auth/authSlice'
import { api } from '../services/api'

export const store = configureStore({
  reducer: { preferences: preferencesReducer, auth: authReducer, [api.reducerPath]: api.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
