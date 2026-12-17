import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Theme = 'light' | 'dark'
export interface PreferencesState {
  theme: Theme
  leftSidebarOpen: boolean
  rightSidebarOpen: boolean
}

const readPreferences = (): PreferencesState => {
  try {
    const stored = localStorage.getItem('knowtree-preferences')
    if (stored) {
      const parsed: Partial<PreferencesState> = JSON.parse(stored)
      return {
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        leftSidebarOpen: parsed.leftSidebarOpen ?? true,
        rightSidebarOpen: parsed.rightSidebarOpen ?? true,
      }
    }
  } catch {
    // Storage can be unavailable in private browsing; in-memory defaults still work.
  }
  return { theme: 'dark', leftSidebarOpen: true, rightSidebarOpen: true }
}

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: readPreferences(),
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) { state.theme = action.payload },
    toggleLeftSidebar(state) { state.leftSidebarOpen = !state.leftSidebarOpen },
    toggleRightSidebar(state) { state.rightSidebarOpen = !state.rightSidebarOpen },
  },
})

export const { setTheme, toggleLeftSidebar, toggleRightSidebar } = preferencesSlice.actions
export default preferencesSlice.reducer
