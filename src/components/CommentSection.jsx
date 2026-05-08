'use client'

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Box, Typography, Avatar, TextField, Button, IconButton, CircularProgress } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { fetchComments, addComment, deleteComment } from '@/store/commentsSlice'
import { getAvatarColor } from '@/utils/avatarColor'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function CommentSection({ taskId, members }) {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const comments = useSelector((s) => s.comments.byTaskId[taskId] || [])
  const loading = useSelector((s) => s.comments.loading)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    dispatch(fetchComments(taskId))
  }, [dispatch, taskId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setSubmitting(true)
    await dispatch(addComment({ taskId, content: content.trim() }))
    setContent('')
    setSubmitting(false)
  }

  const canDeleteComment = (comment) => comment.userId === user?.id

  const userInitials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', mb: 1.5, display: 'block' }}>
        COMMENTS ({comments.length})
      </Typography>

      {loading && comments.length === 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
          <CircularProgress size={20} />
        </Box>
      )}

      {comments.length === 0 && !loading && (
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 1.5 }}>
          No comments yet.
        </Typography>
      )}

      {/* Comment list */}
      <Box sx={{ mb: 2 }}>
        {comments.map((comment) => {
          const initials = comment.user?.name
            ?.split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()

          return (
            <Box key={comment.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
              <Avatar sx={{ width: 28, height: 28, fontSize: 11, fontWeight: 700, bgcolor: getAvatarColor(comment.userId), flexShrink: 0 }}>
                {initials}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {comment.user?.name}
                  </Typography>
                  <Typography variant="caption" color="text.disabled">
                    {timeAgo(comment.createdAt)}
                  </Typography>
                  {canDeleteComment(comment) && (
                    <IconButton
                      size="small"
                      sx={{ ml: 'auto', p: 0.25 }}
                      onClick={() => dispatch(deleteComment({ commentId: comment.id, taskId }))}
                    >
                      <DeleteOutlineIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                    </IconButton>
                  )}
                </Box>
                <Typography variant="body2" sx={{ fontSize: 13, color: 'text.primary', mt: 0.25 }}>
                  {comment.content}
                </Typography>
              </Box>
            </Box>
          )
        })}
      </Box>

      {/* Add comment */}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <Avatar sx={{ width: 28, height: 28, fontSize: 11, fontWeight: 700, bgcolor: getAvatarColor(user?.id), flexShrink: 0 }}>
          {userInitials}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <TextField
            size="small"
            fullWidth
            multiline
            maxRows={3}
            placeholder="Write a comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': { fontSize: 13 },
              mb: 0.75,
            }}
          />
          <Button
            type="submit"
            size="small"
            variant="contained"
            disabled={!content.trim() || submitting}
            sx={{ fontSize: 12, py: 0.4 }}
          >
            Comment
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
