'use client'

import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  Box,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { createProject, updateProject } from '@/store/projectsSlice'

export default function CreateProjectDialog({ open, onClose, projectToEdit = null }) {
  const dispatch = useDispatch()
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isEditMode = Boolean(projectToEdit)

  useEffect(() => {
    if (!open) return

    if (isEditMode) {
      setName(projectToEdit.name || '')
      setDescription(projectToEdit.description || '')
    } else {
      setName('')
      setDescription('')
    }
    setError('')
  }, [open, isEditMode, projectToEdit])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Project name is required')
      return
    }
    setLoading(true)
    setError('')

    const payload = { name: name.trim(), description: description.trim() }
    const result = isEditMode
      ? await dispatch(updateProject({ projectId: projectToEdit.id, ...payload }))
      : await dispatch(createProject(payload))

    setLoading(false)

    if (result.error) {
      setError(result.payload || (isEditMode ? 'Failed to update project' : 'Failed to create project'))
    } else {
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={fullScreen}>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEditMode ? 'Edit Project' : 'Create New Project'}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Project Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            size="small"
            autoFocus
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            size="small"
            multiline
            rows={3}
            placeholder="What is this project about?"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? (isEditMode ? 'Saving...' : 'Creating...') : (isEditMode ? 'Save Changes' : 'Create Project')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
