'use client'

import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Card,
  CardContent,
  CardActionArea,
  Grid2,
  CircularProgress,
  Divider,
} from '@mui/material'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import FolderIcon from '@mui/icons-material/Folder'
import axios from 'axios'
import StatusChip from '@/components/StatusChip'
import { getAvatarColor } from '@/utils/avatarColor'

function formatDate(dateStr) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'DONE') return false
  return new Date(dateStr) < new Date()
}

export default function MyProfilePage() {
  const router = useRouter()
  const user = useSelector((s) => s.auth.user)
  const { list: projects } = useSelector((s) => s.projects)
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/tasks/my')
      .then((res) => setTasks(res.data.data))
      .finally(() => setTasksLoading(false))
  }, [])

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const myProjects = projects.filter((p) =>
    p.members?.some((m) => m.userId === user?.id)
  )

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1100, mx: 'auto' }}>
      {/* User info */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 4 }}>
        <Avatar
          sx={{
            width: 64,
            height: 64,
            fontSize: 24,
            fontWeight: 700,
            bgcolor: getAvatarColor(user?.id),
          }}
        >
          {initials}
        </Avatar>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {user?.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {user?.email}
          </Typography>
          <Chip
            label={user?.role}
            size="small"
            sx={{
              mt: 0.75,
              height: 20,
              fontSize: 11,
              fontWeight: 700,
              bgcolor: 'rgba(99,107,47,0.12)',
              color: '#636B2F',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        </Box>
      </Box>

      <Divider sx={{ mb: 4 }} />

      {/* My Tasks */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          My Tasks
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1, fontWeight: 400 }}>
            ({tasks.length})
          </Typography>
        </Typography>

        {tasksLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : tasks.length === 0 ? (
          <Typography variant="body2" color="text.disabled">
            No tasks assigned to you.
          </Typography>
        ) : (
          <Grid2 container spacing={2}>
            {tasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status)
              return (
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={task.id} sx={{ display: 'flex' }}>
                  <Card
                    sx={{
                      height: '100%',
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'box-shadow 0.15s',
                    }}
                  >
                    <CardActionArea
                      onClick={() => router.push(`/dashboard/projects/${task.project.id}/tasks/${task.id}`)}
                      sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                    >
                      <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                          <StatusChip status={task.status} />
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            fontSize: 14,
                            mb: 0.75,
                            color: task.status === 'DONE' ? 'text.secondary' : 'text.primary',
                            textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
                          }}
                        >
                          {task.title}
                        </Typography>
                        {task.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              fontSize: 12,
                              mb: 1,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {task.description}
                          </Typography>
                        )}

                        <Box sx={{ mt: 'auto', display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <FolderIcon sx={{ fontSize: 12, color: 'text.disabled' }} />
                            <Typography variant="caption" color="text.secondary">
                              {task.project.name}
                            </Typography>
                          </Box>
                          {task.dueDate && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              <CalendarTodayIcon sx={{ fontSize: 12, color: overdue ? 'error.main' : 'text.disabled' }} />
                              <Typography
                                variant="caption"
                                sx={{ color: overdue ? 'error.main' : 'text.secondary', fontWeight: overdue ? 600 : 400 }}
                              >
                                {formatDate(task.dueDate)}
                                {overdue && ' · Overdue'}
                              </Typography>
                            </Box>
                          )}
                          {task.estimatedTime && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              <AccessTimeIcon sx={{ fontSize: 12, color: 'text.disabled' }} />
                              <Typography variant="caption" color="text.secondary">
                                {task.estimatedTime}h
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid2>
              )
            })}
          </Grid2>
        )}
      </Box>

      {/* My Projects */}
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          My Projects
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1, fontWeight: 400 }}>
            ({myProjects.length})
          </Typography>
        </Typography>

        {myProjects.length === 0 ? (
          <Typography variant="body2" color="text.disabled">
            You are not a member of any project yet.
          </Typography>
        ) : (
          <Grid2 container spacing={2}>
            {myProjects.map((project) => {
              const membership = project.members?.find((m) => m.userId === user?.id)
              return (
                <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={project.id} sx={{ display: 'flex' }}>
                  <Card
                    sx={{
                      height: '100%',
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'box-shadow 0.15s',
                    }}
                  >
                    <CardActionArea
                      onClick={() => router.push(`/dashboard/projects/${project.id}`)}
                      sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                    >
                      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 700,
                              fontSize: 15,
                              lineHeight: 1.3,
                              flex: 1,
                              pr: 1,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {project.name}
                          </Typography>
                          {membership && (
                            <Chip
                              label={membership.role}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: 10,
                                fontWeight: 700,
                                bgcolor: membership.role === 'OWNER' ? '#D4DE95' : '#BAC095',
                                color: '#3D4127',
                                '& .MuiChip-label': { px: 0.75 },
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </Box>
                        {project.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              fontSize: 13,
                              mb: 2,
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              lineHeight: 1.6,
                            }}
                          >
                            {project.description}
                          </Typography>
                        )}
                        <Box sx={{ display: 'flex', gap: 2, mt: 'auto' }}>
                          <Typography variant="caption" color="text.secondary">
                            <b>{project._count?.tasks || 0}</b> tasks
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            <b>{project.members?.length || 0}</b> members
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid2>
              )
            })}
          </Grid2>
        )}
      </Box>
    </Box>
  )
}
