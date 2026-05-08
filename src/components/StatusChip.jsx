'use client'

import { Chip } from '@mui/material'

const STATUS_CONFIG = {
  TODO: { label: 'To Do', color: '#3D4127', bg: '#D4DE95' },
  IN_PROGRESS: { label: 'In Progress', color: '#636B2F', bg: '#FFF88F' },
  DONE: { label: 'Done', color: '#3D4127', bg: '#BAC095' },
}

export default function StatusChip({ status, size = 'small' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.TODO
  return (
    <Chip
      label={config.label}
      size={size}
      sx={{
        bgcolor: config.bg,
        color: config.color,
        fontWeight: 600,
        fontSize: size === 'small' ? 11 : 12,
        height: size === 'small' ? 22 : 28,
        '& .MuiChip-label': { px: 1 },
      }}
    />
  )
}
