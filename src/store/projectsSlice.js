import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get('/api/projects')
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch projects')
    }
  },
  {
    // Skip if already loaded
    condition: (_, { getState }) => !getState().projects.loaded,
  }
)

export const createProject = createAsyncThunk(
  'projects/create',
  async ({ name, description }, { rejectWithValue }) => {
    try {
      const res = await axios.post('/api/projects', { name, description })
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to create project')
    }
  }
)

export const fetchProjectDetails = createAsyncThunk(
  'projects/fetchDetails',
  async (projectId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/projects/${projectId}`)
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch project')
    }
  }
)

export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (projectId, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/projects/${projectId}`)
      return projectId
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to delete project')
    }
  }
)

export const updateProject = createAsyncThunk(
  'projects/update',
  async ({ projectId, name, description }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`/api/projects/${projectId}`, { name, description })
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to update project')
    }
  }
)

export const addMember = createAsyncThunk(
  'projects/addMember',
  async ({ projectId, email }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`/api/projects/${projectId}/members`, { email })
      return res.data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to add member')
    }
  }
)

export const removeMember = createAsyncThunk(
  'projects/removeMember',
  async ({ projectId, userId }, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/projects/${projectId}/members/${userId}`)
      return { projectId, userId }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to remove member')
    }
  }
)

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    list: [],
    loaded: false,
    detailsById: {},       // { [projectId]: projectDetails }
    currentProject: null,  // pointer to the currently viewed project
    loading: false,
    detailsLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentProject(state) {
      state.currentProject = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProjects
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        state.list = action.payload
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // createProject
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })
      // fetchProjectDetails
      .addCase(fetchProjectDetails.pending, (state) => {
        state.detailsLoading = true
        state.error = null
      })
      .addCase(fetchProjectDetails.fulfilled, (state, action) => {
        state.detailsLoading = false
        state.detailsById[action.payload.id] = action.payload
        state.currentProject = action.payload
      })
      .addCase(fetchProjectDetails.rejected, (state, action) => {
        state.detailsLoading = false
        state.error = action.payload
      })
      // deleteProject
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p.id !== action.payload)
        delete state.detailsById[action.payload]
        if (state.currentProject?.id === action.payload) {
          state.currentProject = null
        }
      })
      // updateProject
      .addCase(updateProject.fulfilled, (state, action) => {
        const updated = action.payload
        const idx = state.list.findIndex((p) => p.id === updated.id)
        if (idx !== -1) {
          state.list[idx] = updated
        }

        if (state.detailsById[updated.id]) {
          state.detailsById[updated.id] = updated
        }

        if (state.currentProject?.id === updated.id) {
          state.currentProject = updated
        }
      })
      // addMember
      .addCase(addMember.fulfilled, (state, action) => {
        const pid = action.payload.projectId
        if (state.detailsById[pid]) {
          state.detailsById[pid].members.push(action.payload)
          if (state.currentProject?.id === pid) {
            state.currentProject = state.detailsById[pid]
          }
        }
      })
      // removeMember
      .addCase(removeMember.fulfilled, (state, action) => {
        const pid = parseInt(action.payload.projectId)
        if (state.detailsById[pid]) {
          state.detailsById[pid].members = state.detailsById[pid].members.filter(
            (m) => m.userId !== action.payload.userId
          )
          if (state.currentProject?.id === pid) {
            state.currentProject = state.detailsById[pid]
          }
        }
      })
  },
})

export const { clearCurrentProject } = projectsSlice.actions
export default projectsSlice.reducer
