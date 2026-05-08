'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Paper,
  TextField,
  InputAdornment,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import PeopleIcon from '@mui/icons-material/People'
import SearchIcon from '@mui/icons-material/Search'
import axios from 'axios'
import { getAvatarColor } from '@/utils/avatarColor'

export default function MembersPage() {
  const router = useRouter()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    axios.get('/api/users').then((res) => {
      setUsers(res.data.data)
      setLoading(false)
    })
  }, [])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ mb: { xs: 2, sm: 3, md: 4 } }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Members
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          All users with access to the platform
        </Typography>
      </Box>

      <TextField
        size="small"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3, maxWidth: 360 }}
        fullWidth
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <PeopleIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="body2" color="text.disabled">No members found.</Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {filtered.map((user) => {
            const initials = user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()

            return (
              <Paper
                key={user.id}
                elevation={0}
                sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      fontSize: 14,
                      fontWeight: 700,
                      bgcolor: getAvatarColor(user.id),
                      flexShrink: 0,
                    }}
                  >
                    {initials}
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.25 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {user.name}
                      </Typography>
                      <Chip
                        label={user.role}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: 10,
                          fontWeight: 700,
                          bgcolor: 'rgba(99,107,47,0.12)',
                          color: '#636B2F',
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                      {user.email}
                    </Typography>

                    {user.projectMembers.length > 0 && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                        {user.projectMembers.map((pm) => (
                          <Chip
                            key={pm.project.id}
                            label={`${pm.project.name} · ${pm.role}`}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => router.push(`/dashboard/projects/${pm.project.id}`)}
                            sx={{
                              height: 20,
                              fontSize: 11,
                              '& .MuiChip-label': { px: 0.75 },
                              '&:hover': { bgcolor: 'action.hover' },
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Paper>
            )
          })}
        </Box>
      )}
    </Box>
  )
}
