import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchTasks = createAsyncThunk(
  'tasks/fetchAll',
  async (projectId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/projects/${projectId}/tasks`)
      return { projectId, tasks: res.data.data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch tasks')
    }
  },
  {
    // Skip if this project's tasks are already cached
    condition: (projectId, { getState }) =>
      getState().tasks.byProjectId[projectId] === undefined,
  }
)

export const createTask = createAsyncThunk(
  'tasks/create',
  async ({ projectId, ...taskData }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`/api/projects/${projectId}/tasks`, taskData)
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to create task')
    }
  }
)

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ taskId, ...updates }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`/api/tasks/${taskId}`, updates)
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to update task')
    }
  }
)

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (taskId, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`)
      return taskId
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to delete task')
    }
  }
)

export const copyTask = createAsyncThunk(
  'tasks/copy',
  async (taskId, { rejectWithValue }) => {
    try {
      const res = await axios.post(`/api/tasks/${taskId}/copy`)
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to copy task')
    }
  }
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    byProjectId: {},   // { [projectId]: Task[] }
    statusFilter: 'ALL',
    loading: false,
    error: null,
  },
  reducers: {
    setStatusFilter(state, action) {
      state.statusFilter = action.payload
    },
    resetStatusFilter(state) {
      state.statusFilter = 'ALL'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false
        state.byProjectId[action.payload.projectId] = action.payload.tasks
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createTask.fulfilled, (state, action) => {
        const pid = action.payload.projectId
        if (!state.byProjectId[pid]) state.byProjectId[pid] = []
        state.byProjectId[pid].unshift(action.payload)
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const pid = action.payload.projectId
        if (state.byProjectId[pid]) {
          const idx = state.byProjectId[pid].findIndex((t) => t.id === action.payload.id)
          if (idx !== -1) state.byProjectId[pid][idx] = action.payload
        }
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        // Search across all cached projects
        for (const pid in state.byProjectId) {
          state.byProjectId[pid] = state.byProjectId[pid].filter((t) => t.id !== action.payload)
        }
      })
      .addCase(copyTask.fulfilled, (state, action) => {
        const pid = action.payload.projectId
        if (!state.byProjectId[pid]) state.byProjectId[pid] = []
        state.byProjectId[pid].unshift(action.payload)
      })
  },
})

export const { setStatusFilter, resetStatusFilter } = tasksSlice.actions
export default tasksSlice.reducer
