import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import projectsReducer from './projectsSlice'
import tasksReducer from './tasksSlice'
import commentsReducer from './commentsSlice'
import themeReducer from './themeSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    tasks: tasksReducer,
    comments: commentsReducer,
    theme: themeReducer,
  },
})
