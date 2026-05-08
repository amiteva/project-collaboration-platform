import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

export const fetchComments = createAsyncThunk(
  'comments/fetchAll',
  async (taskId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/tasks/${taskId}/comments`)
      return { taskId, comments: res.data.data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch comments')
    }
  },
  {
    // Skip if comments for this task are already cached
    condition: (taskId, { getState }) =>
      getState().comments.byTaskId[taskId] === undefined,
  }
)

export const addComment = createAsyncThunk(
  'comments/add',
  async ({ taskId, content }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`/api/tasks/${taskId}/comments`, { content })
      return { taskId, comment: res.data.data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to add comment')
    }
  }
)

export const deleteComment = createAsyncThunk(
  'comments/delete',
  async ({ commentId, taskId }, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/comments/${commentId}`)
      return { commentId, taskId }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to delete comment')
    }
  }
)

const commentsSlice = createSlice({
  name: 'comments',
  initialState: {
    // keyed by taskId
    byTaskId: {},
    loading: false,
    error: null,
  },
  reducers: {
    clearComments(state) {
      state.byTaskId = {}
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.loading = false
        state.byTaskId[action.payload.taskId] = action.payload.comments
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { taskId, comment } = action.payload
        if (!state.byTaskId[taskId]) state.byTaskId[taskId] = []
        state.byTaskId[taskId].push(comment)
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        const { commentId, taskId } = action.payload
        if (state.byTaskId[taskId]) {
          state.byTaskId[taskId] = state.byTaskId[taskId].filter((c) => c.id !== commentId)
        }
      })
  },
})

export const { clearComments } = commentsSlice.actions
export default commentsSlice.reducer
