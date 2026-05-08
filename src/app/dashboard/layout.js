'use client'

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import { Box, CircularProgress, AppBar, Toolbar, IconButton, Typography } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import Sidebar from '@/components/Sidebar'
import { setUser } from '@/store/authSlice'
import { fetchProjects } from '@/store/projectsSlice'
import axios from 'axios'

const DRAWER_WIDTH = 240

export default function DashboardLayout({ children }) {
  const dispatch = useDispatch()
  const router = useRouter()
  const user = useSelector((s) => s.auth.user)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Restore session on hard refresh — only runs when user is missing
  useEffect(() => {
    if (!user) {
      axios.get('/api/auth/me')
        .then((res) => dispatch(setUser(res.data.data)))
        .catch(() => router.push('/login'))
    }
  }, [dispatch, router, user])

  // Fetch projects once when user is available (cached after first load)
  useEffect(() => {
    if (user) dispatch(fetchProjects())
  }, [dispatch, user])

  if (!user) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <Box
        component="main"
        sx={{
          flex: 1,
          ml: { xs: 0, md: `${DRAWER_WIDTH}px` },
          bgcolor: 'background.default',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Mobile top AppBar — hidden on desktop */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{ display: { xs: 'flex', md: 'none' }, bgcolor: '#F7D78D' }}
        >
          <Toolbar>
            <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1.5, color: '#3D4127' }}>
              <MenuIcon />
            </IconButton>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  bgcolor: '#636B2F',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 14,
                  color: '#FFF88F',
                }}
              >
                C
              </Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#3D4127' }}>
                CollabHub
              </Typography>
            </Box>
          </Toolbar>
        </AppBar>

        {children}
      </Box>
    </Box>
  )
}
