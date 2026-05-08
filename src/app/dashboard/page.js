'use client'

import { useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Grid2,
  Card,
  CardContent,
  CardActionArea,
  Chip,
  CircularProgress,
  Button,
} from '@mui/material'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import GroupIcon from '@mui/icons-material/Group'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
export default function DashboardPage() {
  const router = useRouter()
  const user = useSelector((s) => s.auth.user)
  const { list: projects, loading } = useSelector((s) => s.projects)

  const totalTasks = projects.reduce((sum, p) => sum + (p._count?.tasks || 0), 0)
  const totalMembers = projects.reduce((sum, p) => sum + (p.members?.length || 0), 0)

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Good morning, {user?.name?.split(' ')[0]} 👋
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Here's an overview of your workspace
        </Typography>
      </Box>

      {/* Stats */}
      <Grid2 container spacing={2.5} sx={{ mb: 4 }}>
        {[
          {
            label: 'My Projects',
            value: projects.length,
            icon: <FolderOpenIcon sx={{ fontSize: 28, color: '#636B2F' }} />,
            bg: '#D4DE95',
          },
          {
            label: 'Total Tasks',
            value: totalTasks,
            icon: <TaskAltIcon sx={{ fontSize: 28, color: '#3D4127' }} />,
            bg: '#BAC095',
          },
          {
            label: 'Collaborators',
            value: totalMembers,
            icon: <GroupIcon sx={{ fontSize: 28, color: '#8F8FBF' }} />,
            bg: '#CCCCFF',
          },
        ].map((stat) => (
          <Grid2 size={{ xs: 12, sm: 4 }} key={stat.label}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 2,
                    bgcolor: stat.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {stat.icon}
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                    {stat.label}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid2>
        ))}
      </Grid2>

      {/* Recent projects */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Recent Projects
        </Typography>
        <Button
          size="small"
          endIcon={<ArrowForwardIcon />}
          onClick={() => router.push('/dashboard/projects')}
          sx={{ fontSize: 13 }}
        >
          View all
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : projects.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <FolderOpenIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography variant="body1" color="text.secondary">
              No projects yet. Go to Projects to create one.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid2 container spacing={2}>
          {projects.slice(0, 6).map((project) => {
            const userMembership = project.members?.find((m) => m.userId === user?.id)
            return (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={project.id} sx={{ display: 'flex' }}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <CardActionArea
                    onClick={() => router.push(`/dashboard/projects/${project.id}`)}
                    sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                  >
                    <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1, '&:last-child': { pb: 2.5 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            fontSize: 15,
                            lineHeight: 1.3,
                            flex: 1,
                            minWidth: 0,
                            pr: 1,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {project.name}
                        </Typography>
                        {userMembership && (
                          <Chip
                            label={userMembership.role}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: 10,
                              fontWeight: 700,
                              bgcolor: userMembership.role === 'OWNER' ? '#D4DE95' : '#BAC095',
                              color: '#3D4127',
                              '& .MuiChip-label': { px: 0.75 },
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </Box>
                      {/* Description spacer — keeps cards uniform even without description */}
                      <Box sx={{ flex: 1 }}>
                        {project.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              fontSize: 13,
                              mb: 1.5,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              lineHeight: 1.6,
                            }}
                          >
                            {project.description}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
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
  )
}
