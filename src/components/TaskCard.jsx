"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import StatusChip from "./StatusChip";
import { deleteTask, copyTask } from "@/store/tasksSlice";
import { getAvatarColor } from "@/utils/avatarColor";

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export default function TaskCard({ task, members, onEdit, projectId }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [anchor, setAnchor] = useState(null);

  const overdue = isOverdue(task.dueDate) && task.status !== "DONE";

  const assigneeInitials = task.assignedTo?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card
      sx={{
        mb: 1.5,
        transition: "box-shadow 0.15s",
        cursor: "pointer",
        "&:hover": { boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
      }}
      onClick={() =>
        router.push(`/dashboard/projects/${projectId}/tasks/${task.id}`)
      }
    >
      <CardContent sx={{ rowGap: 2, p: 2, "&:last-child": { pb: 2 } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {/* Title and status */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 0.5,
                flexWrap: "wrap",
              }}
            >
              <StatusChip status={task.status} />
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  fontSize: 14,
                  color:
                    task.status === "DONE" ? "text.secondary" : "text.primary",
                  textDecoration:
                    task.status === "DONE" ? "line-through" : "none",
                }}
              >
                {task.title}
              </Typography>
            </Box>

            {/* Description */}
            {task.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: "2px",
                  mb: "10px",
                  fontSize: 13,
                  lineHeight: 1.5,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {task.description}
              </Typography>
            )}

            {/* Meta row */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              {task.dueDate && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <CalendarTodayIcon
                    sx={{
                      fontSize: 12,
                      color: overdue ? "error.main" : "text.disabled",
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: overdue ? "error.main" : "text.secondary",
                      fontWeight: overdue ? 600 : 400,
                    }}
                  >
                    {formatDate(task.dueDate)}
                    {overdue && " · Overdue"}
                  </Typography>
                </Box>
              )}

              {task.estimatedTime && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <AccessTimeIcon
                    sx={{ fontSize: 12, color: "text.disabled" }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {task.estimatedTime}h
                  </Typography>
                </Box>
              )}

              {/* Comment count — static, no fetch */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                <ChatBubbleOutlineIcon
                  sx={{ fontSize: 12, color: "text.disabled" }}
                />
                <Typography variant="caption" color="text.secondary">
                  {task._count?.comments ?? 0}
                </Typography>
              </Box>

              <Typography variant="caption" color="text.disabled">
                by {task.createdBy?.name}
              </Typography>
            </Box>
          </Box>

          {/* Right side: assignee avatar + menu */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              flexShrink: 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {task.assignedTo ? (
              <Tooltip title={`Assigned to ${task.assignedTo.name}`}>
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: getAvatarColor(task.assignedToUserId),
                  }}
                >
                  {assigneeInitials}
                </Avatar>
              </Tooltip>
            ) : (
              <Tooltip title="Unassigned">
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: 11,
                    bgcolor: "#BAC095",
                    color: "#3D4127",
                  }}
                >
                  ?
                </Avatar>
              </Tooltip>
            )}

            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setAnchor(e.currentTarget);
              }}
            >
              <MoreHorizIcon fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={anchor}
              open={Boolean(anchor)}
              onClose={() => setAnchor(null)}
            >
              <MenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setAnchor(null);
                  onEdit(task);
                }}
              >
                Edit task
              </MenuItem>
              <MenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setAnchor(null);
                  dispatch(copyTask(task.id));
                }}
              >
                Copy task
              </MenuItem>
              <MenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setAnchor(null);
                  dispatch(deleteTask(task.id));
                }}
                sx={{ color: "error.main" }}
              >
                Delete task
              </MenuItem>
            </Menu>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
