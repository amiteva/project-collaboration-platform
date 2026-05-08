'use client'

import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Grid2,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { deleteProject } from '@/store/projectsSlice'
import CreateProjectDialog from '@/components/CreateProjectDialog'

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ProjectsPage() {
  const dispatch = useDispatch()
  const router = useRouter()
  const user = useSelector((s) => s.auth.user)
  const { list: projects, loading } = useSelector((s) => s.projects)
  const [createOpen, setCreateOpen] = useState(false)
  const [editProject, setEditProject] = useState(null)
  const [menuAnchor, setMenuAnchor] = useState(null)
  const [menuProject, setMenuProject] = useState(null)
  const gridRef = useRef(null)

  useEffect(() => {
    if (!projects.length) return
    const equalize = () => {
      const cards = gridRef.current?.querySelectorAll('.project-card')
      if (!cards?.length) return
      cards.forEach((c) => (c.style.height = 'auto'))
      const max = Math.max(...Array.from(cards).map((c) => c.getBoundingClientRect().height))
      cards.forEach((c) => (c.style.height = `${max}px`))
    }
    const ro = new ResizeObserver(equalize)
    if (gridRef.current) ro.observe(gridRef.current)
    requestAnimationFrame(equalize)
    return () => ro.disconnect()
  }, [projects])

  const canManage = (project) => {
    if (user?.role === 'ADMIN') return true
    return project.members?.find((m) => m.userId === user?.id)?.role === 'OWNER'
  }

  const handleDelete = async (projectId) => {
    setMenuAnchor(null)
    setMenuProject(null)
    await dispatch(deleteProject(projectId))
  }

  const handleEdit = (project) => {
    setMenuAnchor(null)
    setMenuProject(null)
    setEditProject(project)
    setCreateOpen(true)
  }


  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 2, sm: 3, md: 4 }, flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Projects
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''} you have access to
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditProject(null)
            setCreateOpen(true)
          }}
          sx={{ fontWeight: 700 }}
        >
          New Project
        </Button>
      </Box>

      {/* Projects grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : projects.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <FolderOpenIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, mb: 1 }}>
            No projects yet
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
            Create your first project to get started.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditProject(null)
              setCreateOpen(true)
            }}
          >
            Create Project
          </Button>
        </Box>
      ) : (
        <Grid2 container spacing={2.5} ref={gridRef}>
          {projects.map((project) => {
            const userMembership = project.members?.find((m) => m.userId === user?.id)
            return (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={project.id} sx={{ display: 'flex' }}>
                <Card
                  className="project-card"
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.15s',
                    '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      router.push(`/dashboard/projects/${project.id}`)
                    }
                  }}
                  onClick={() => router.push(`/dashboard/projects/${project.id}`)}
                >
                  <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1, '&:last-child': { pb: 2.5 } }}>
                    {/* Title row */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3, flex: 1, pr: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}>
                        {project.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0, alignItems: 'center' }}>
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
                            }}
                          />
                        )}
                        {user?.role === 'ADMIN' && !userMembership && (
                          <Chip
                            label="ADMIN"
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: 10,
                              fontWeight: 700,
                              bgcolor: 'rgba(143,143,191,0.15)',
                              color: '#8F8FBF',
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                        )}
                        {canManage(project) && (
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              e.preventDefault()
                              setMenuAnchor(e.currentTarget)
                              setMenuProject(project)
                            }}
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>

                    {/* Description — flex: 1 keeps cards uniform even without description */}
                    <Box sx={{ flex: 1 }}>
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
                    </Box>

                    {/* Stats */}
                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        <b>{project._count?.tasks || 0}</b> tasks
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        <b>{project.members?.length || 0}</b> members
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(project.createdAt)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid2>
            )
          })}
        </Grid2>
      )}

      {/* Context menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => {
          setMenuAnchor(null)
          setMenuProject(null)
        }}
      >
        <MenuItem
          onClick={() => menuProject && handleEdit(menuProject)}
        >
          Edit project
        </MenuItem>
        <MenuItem
          sx={{ color: 'error.main' }}
          onClick={() => menuProject && handleDelete(menuProject.id)}
        >
          Delete project
        </MenuItem>
      </Menu>

      <CreateProjectDialog
        open={createOpen}
        projectToEdit={editProject}
        onClose={() => {
          setCreateOpen(false)
          setEditProject(null)
        }}
      />
    </Box>
  )
}
