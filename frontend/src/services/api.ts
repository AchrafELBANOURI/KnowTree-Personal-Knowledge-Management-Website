import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { Credentials, CurrentUser } from '../features/auth/authSlice'

export interface HealthResponse {
  status: string
  service: string
  timestamp: string
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      const authState = (getState() as { auth: { credentials: Credentials | null } }).auth
      if (authState.credentials) {
        headers.set('Authorization', `Basic ${btoa(`${authState.credentials.username}:${authState.credentials.password}`)}`)
      }
      return headers
    },
  }),
  tagTypes: ['Health', 'Identity'],
  endpoints: (builder) => ({
    getHealth: builder.query<HealthResponse, void>({ query: () => '/health', providesTags: ['Health'] }),
  }),
})

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<CurrentUser, Credentials>({
      async queryFn(credentials, _queryApi, _extraOptions, baseQuery) {
        const authorization = `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`
        const result = await baseQuery({ url: '/auth/me', headers: { Authorization: authorization } })
        if (result.error) return { error: result.error }
        return { data: result.data as CurrentUser }
      },
      invalidatesTags: ['Identity'],
    }),
    getCurrentUser: builder.query<CurrentUser, void>({ query: () => '/auth/me', providesTags: ['Identity'] }),
  }),
})

export const { useGetHealthQuery } = api
export const { useLoginMutation, useGetCurrentUserQuery } = authApi
