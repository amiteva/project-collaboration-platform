'use client'

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Button,
  Chip,
  Avatar,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Tooltip,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import EditIcon from '@mui/icons-material/Edit'
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'
import { fetchProjectDetails } from '@/store/projectsSlice'
import { fetchTasks, updateTask } from '@/store/tasksSlice'
import StatusChip from '@/components/StatusChip'
import CommentSection from '@/components/CommentSection'
import TaskFormDialog from '@/components/TaskFormDialog'
import { getAvatarColor } from '@/utils/avatarColor'

function formatDate(dateStr) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function toInputDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toISOString().split('T')[0]
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'DONE') return false
  return new Date(dateStr) < new Date()
}

// A small inline-editable field wrapper
function InlineField({ label, displayNode, editNode, onSave, onCancel, isEditing, setIsEditing, saving }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      {isEditing ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {editNode}
          <Tooltip title="Save">
            <IconButton size="small" onClick={onSave} disabled={saving} sx={{ color: 'success.main' }}>
              <CheckIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Cancel">
            <IconButton size="small" onClick={onCancel}>
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      ) : (
        <Box
          onClick={() => setIsEditing(true)}
          sx={{
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            borderRadius: 1,
            px: 0.75,
            py: 0.25,
            mx: -0.75,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          {displayNode}
          <EditIcon sx={{ fontSize: 12, color: 'text.disabled', opacity: 0, '.MuiBox-root:hover &': { opacity: 1 } }} />
        </Box>
      )}
    </Box>
  )
}

export default function TaskDetailPage() {
  const { id: projectId, taskId } = useParams()
  const dispatch = useDispatch()
  const router = useRouter()
  const currentProject = useSelector((s) => s.projects.detailsById[projectId] || s.projects.currentProject)
  const allTasks = useSelector((s) => s.tasks.byProjectId[projectId])
  const user = useSelector((s) => s.auth.user)
  const [editOpen, setEditOpen] = useState(false)

  // Inline edit state
  const [editingAssignee, setEditingAssignee] = useState(false)
  const [editingDueDate, setEditingDueDate] = useState(false)
  const [editingEstimate, setEditingEstimate] = useState(false)
  const [assigneeVal, setAssigneeVal] = useState('')
  const [dueDateVal, setDueDateVal] = useState('')
  const [estimateVal, setEstimateVal] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dispatch(fetchProjectDetails(projectId))
    dispatch(fetchTasks(projectId))
  }, [dispatch, projectId])

  const task = allTasks?.find((t) => t.id === parseInt(taskId))
  const members = currentProject?.members || []
  const userMembership = members.find((m) => m.userId === user?.id)
  const canEdit = user?.role === 'ADMIN' || !!userMembership

  const overdue = isOverdue(task?.dueDate, task?.status)

  const assigneeInitials = task?.assignedTo?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  // Open inline editors: seed current values
  const openAssignee = () => {
    setAssigneeVal(task?.assignedToUserId ?? '')
    setEditingAssignee(true)
  }
  const openDueDate = () => {
    setDueDateVal(toInputDate(task?.dueDate))
    setEditingDueDate(true)
  }
  const openEstimate = () => {
    setEstimateVal(task?.estimatedTime ?? '')
    setEditingEstimate(true)
  }

  const saveField = async (updates) => {
    setSaving(true)
    await dispatch(updateTask({ taskId: task.id, ...updates }))
    setSaving(false)
  }

  const saveAssignee = async () => {
    await saveField({ assignedToUserId: assigneeVal === '' ? null : assigneeVal })
    setEditingAssignee(false)
  }
  const saveDueDate = async () => {
    await saveField({ dueDate: dueDateVal || null })
    setEditingDueDate(false)
  }
  const saveEstimate = async () => {
    await saveField({ estimatedTime: estimateVal === '' ? null : parseFloat(estimateVal) })
    setEditingEstimate(false)
  }

  if (allTasks === undefined) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!task) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Alert severity="error" sx={{ mb: 2 }}>Task not found.</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => router.push(`/dashboard/projects/${projectId}`)}>
          Back to Project
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1100, mx: 'auto' }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push(`/dashboard/projects/${projectId}`)}
        sx={{ mb: 3, color: 'text.secondary', fontWeight: 500 }}
      >
        Back to Project
      </Button>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, border: '1px solid', borderColor: 'divider' }} elevation={0}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 1 }}>
              <StatusChip status={task.status} />
              {overdue && (
                <Chip
                  label="Overdue"
                  size="small"
                  sx={{ bgcolor: '#F7D78D', color: '#3D4127', fontWeight: 700, fontSize: 11 }}
                />
              )}
            </Box>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              lineHeight: 1.3,
              textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
              color: task.status === 'DONE' ? 'text.secondary' : 'text.primary',
            }}>
              {task.title}
            </Typography>
          </Box>
          {canEdit && (
            <Button
              startIcon={<EditIcon />}
              variant="outlined"
              size="small"
              onClick={() => setEditOpen(true)}
              sx={{ flexShrink: 0 }}
            >
              Edit
            </Button>
          )}
        </Box>

        {task.description ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.7 }}>
            {task.description}
          </Typography>
        ) : (
          <Typography variant="body2" color="text.disabled" sx={{ mb: 2.5, fontStyle: 'italic' }}>
            No description.
          </Typography>
        )}

        <Divider sx={{ mb: 2.5 }} />

        {/* Metadata grid with inline editing */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
          {/* Assignee */}
          <InlineField
            label="Assignee"
            isEditing={editingAssignee && canEdit}
            setIsEditing={canEdit ? openAssignee : () => {}}
            saving={saving}
            onSave={saveAssignee}
            onCancel={() => setEditingAssignee(false)}
            editNode={
              <Select
                size="small"
                value={assigneeVal}
                onChange={(e) => setAssigneeVal(e.target.value)}
                sx={{ fontSize: 13, minWidth: 140 }}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {members.map((m) => (
                  <MenuItem key={m.userId} value={m.userId}>{m.user?.name}</MenuItem>
                ))}
              </Select>
            }
            displayNode={
              task.assignedTo ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: 10, fontWeight: 700, bgcolor: getAvatarColor(task.assignedToUserId) }}>
                    {assigneeInitials}
                  </Avatar>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13 }}>
                    {task.assignedTo.name}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.disabled" sx={{ fontSize: 13 }}>Unassigned</Typography>
              )
            }
          />

          {/* Created by — not editable */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
              Created by
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13 }}>
              {task.createdBy?.name}
            </Typography>
          </Box>

          {/* Due date */}
          <InlineField
            label="Due date"
            isEditing={editingDueDate && canEdit}
            setIsEditing={canEdit ? openDueDate : () => {}}
            saving={saving}
            onSave={saveDueDate}
            onCancel={() => setEditingDueDate(false)}
            editNode={
              <TextField
                type="date"
                size="small"
                value={dueDateVal}
                onChange={(e) => setDueDateVal(e.target.value)}
                sx={{ fontSize: 13, width: 160 }}
                inputProps={{ style: { fontSize: 13 } }}
              />
            }
            displayNode={
              task.dueDate ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CalendarTodayIcon sx={{ fontSize: 13, color: overdue ? 'error.main' : 'text.secondary' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13, color: overdue ? 'error.main' : 'text.primary' }}>
                    {formatDate(task.dueDate)}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.disabled" sx={{ fontSize: 13 }}>—</Typography>
              )
            }
          />

          {/* Estimate */}
          <InlineField
            label="Estimate"
            isEditing={editingEstimate && canEdit}
            setIsEditing={canEdit ? openEstimate : () => {}}
            saving={saving}
            onSave={saveEstimate}
            onCancel={() => setEditingEstimate(false)}
            editNode={
              <TextField
                type="number"
                size="small"
                value={estimateVal}
                onChange={(e) => setEstimateVal(e.target.value)}
                placeholder="Hours"
                sx={{ width: 100 }}
                inputProps={{ min: 0, step: 0.5, style: { fontSize: 13 } }}
              />
            }
            displayNode={
              task.estimatedTime ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AccessTimeIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13 }}>
                    {task.estimatedTime}h
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.disabled" sx={{ fontSize: 13 }}>—</Typography>
              )
            }
          />
        </Box>
      </Paper>

      {/* Comments */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider' }} elevation={0}>
        <CommentSection taskId={taskId} members={members} />
      </Paper>

      <TaskFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        projectId={projectId}
        members={members}
        editTask={task}
      />
    </Box>
  )
}
