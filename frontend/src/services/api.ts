import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { Credentials, CurrentUser } from '../features/auth/authSlice'

export interface HealthResponse {
  status: string
  service: string
  timestamp: string
}

export type NodeKind = 'SPACE' | 'FOLDER' | 'NOTE'
export interface KnowledgeNode {
  id: string
  parentId: string | null
  kind: NodeKind
  title: string
  sortOrder: number
  archivedAt: string | null
  createdAt: string | null
  updatedAt: string | null
}
export interface KnowledgeTreeNode extends KnowledgeNode {
  archived: boolean
  children: KnowledgeTreeNode[]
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
  tagTypes: ['Health', 'Identity', 'KnowledgeNode'],
  endpoints: (builder) => ({
    getHealth: builder.query<HealthResponse, void>({ query: () => '/health', providesTags: ['Health'] }),
    getKnowledgeTree: builder.query<KnowledgeTreeNode[], void>({ query: () => '/knowledge-nodes/tree', providesTags: ['KnowledgeNode'] }),
    getKnowledgeNodes: builder.query<KnowledgeNode[], void>({ query: () => '/knowledge-nodes', providesTags: ['KnowledgeNode'] }),
    createKnowledgeNode: builder.mutation<KnowledgeNode, { title: string; kind: NodeKind; parentId: string | null }>({ query: (body) => ({ url: '/knowledge-nodes', method: 'POST', body }), invalidatesTags: ['KnowledgeNode'] }),
    renameKnowledgeNode: builder.mutation<KnowledgeNode, { id: string; title: string }>({ query: ({ id, ...body }) => ({ url: `/knowledge-nodes/${id}`, method: 'PATCH', body }), invalidatesTags: ['KnowledgeNode'] }),
    moveKnowledgeNode: builder.mutation<KnowledgeNode, { id: string; parentId: string | null; sortOrder?: number }>({ query: ({ id, ...body }) => ({ url: `/knowledge-nodes/${id}/move`, method: 'POST', body }), invalidatesTags: ['KnowledgeNode'] }),
    reorderKnowledgeNodes: builder.mutation<KnowledgeNode[], { parentId: string | null; orderedIds: string[] }>({ query: ({ parentId, ...body }) => ({ url: '/knowledge-nodes/reorder', method: 'PUT', params: parentId ? { parentId } : {}, body }), invalidatesTags: ['KnowledgeNode'] }),
    duplicateKnowledgeNode: builder.mutation<KnowledgeNode, string>({ query: (id) => ({ url: `/knowledge-nodes/${id}/duplicate`, method: 'POST' }), invalidatesTags: ['KnowledgeNode'] }),
    archiveKnowledgeNode: builder.mutation<KnowledgeNode, string>({ query: (id) => ({ url: `/knowledge-nodes/${id}/archive`, method: 'POST' }), invalidatesTags: ['KnowledgeNode'] }),
    deleteKnowledgeNode: builder.mutation<void, string>({ query: (id) => ({ url: `/knowledge-nodes/${id}`, method: 'DELETE' }), invalidatesTags: ['KnowledgeNode'] }),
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

export const { useGetHealthQuery, useGetKnowledgeTreeQuery, useGetKnowledgeNodesQuery,
  useCreateKnowledgeNodeMutation, useRenameKnowledgeNodeMutation, useMoveKnowledgeNodeMutation,
  useReorderKnowledgeNodesMutation, useDuplicateKnowledgeNodeMutation, useArchiveKnowledgeNodeMutation,
  useDeleteKnowledgeNodeMutation } = api
export const { useLoginMutation, useGetCurrentUserQuery } = authApi
