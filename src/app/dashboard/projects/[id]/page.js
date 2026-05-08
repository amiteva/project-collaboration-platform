"use client";

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Avatar,
  AvatarGroup,
  IconButton,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
  Menu,
  MenuItem,
  Alert,
  Paper,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SortIcon from "@mui/icons-material/Sort";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import { fetchProjectDetails, removeMember } from "@/store/projectsSlice";
import { fetchTasks, setStatusFilter } from "@/store/tasksSlice";
import TaskCard from "@/components/TaskCard";
import TaskFormDialog from "@/components/TaskFormDialog";
import AddMemberDialog from "@/components/AddMemberDialog";
import { getAvatarColor } from "@/utils/avatarColor";
import axios from "axios";

const STATUS_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

const TASK_SORT_OPTIONS = [
  { value: "TITLE_AZ", label: "Title (A-Z)" },
  { value: "TITLE_ZA", label: "Title (Z-A)" },
  { value: "DUE_DATE_AZ", label: "Due Date (Earliest first)" },
  { value: "DUE_DATE_ZA", label: "Due Date (Latest first)" },
  { value: "ASSIGNED_TO_AZ", label: "Assigned To (A-Z)" },
  { value: "ASSIGNED_TO_ZA", label: "Assigned To (Z-A)" },
  { value: "CREATED_AT_AZ", label: "Created At (Oldest first)" },
  { value: "CREATED_AT_ZA", label: "Created At (Newest first)" },
];

export default function ProjectDetailPage() {
  const { id: projectId } = useParams();
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((s) => s.auth.user);
  const currentProject = useSelector(
    (s) => s.projects.detailsById[projectId] || s.projects.currentProject,
  );
  const { detailsLoading, error: projectError } = useSelector(
    (s) => s.projects,
  );
  const allTasks = useSelector((s) => s.tasks.byProjectId[projectId] || []);
  const { statusFilter, loading: tasksLoading } = useSelector((s) => s.tasks);

  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [restrictedProjectPreview, setRestrictedProjectPreview] =
    useState(null);
  const [taskSort, setTaskSort] = useState("CREATED_AT_ZA");
  const [sortMenuAnchor, setSortMenuAnchor] = useState(null);

  const tasks = useMemo(() => {
    const filtered =
      statusFilter === "ALL"
        ? allTasks
        : allTasks.filter((t) => t.status === statusFilter);

    const sorted = [...filtered];

    const compareText = (a, b, direction = "asc") => {
      const aText = (a || "").toLowerCase();
      const bText = (b || "").toLowerCase();
      if (!aText && !bText) return 0;
      if (!aText) return 1;
      if (!bText) return -1;
      return direction === "asc"
        ? aText.localeCompare(bText)
        : bText.localeCompare(aText);
    };

    const compareDate = (a, b, direction = "asc") => {
      const aTime = a ? new Date(a).getTime() : null;
      const bTime = b ? new Date(b).getTime() : null;
      if (aTime === null && bTime === null) return 0;
      if (aTime === null) return 1;
      if (bTime === null) return -1;
      return direction === "asc" ? aTime - bTime : bTime - aTime;
    };

    sorted.sort((a, b) => {
      switch (taskSort) {
        case "TITLE_AZ":
          return compareText(a.title, b.title, "asc");
        case "TITLE_ZA":
          return compareText(a.title, b.title, "desc");
        case "DUE_DATE_AZ":
          return compareDate(a.dueDate, b.dueDate, "asc");
        case "DUE_DATE_ZA":
          return compareDate(a.dueDate, b.dueDate, "desc");
        case "ASSIGNED_TO_AZ":
          return compareText(a.assignedTo?.name, b.assignedTo?.name, "asc");
        case "ASSIGNED_TO_ZA":
          return compareText(a.assignedTo?.name, b.assignedTo?.name, "desc");
        case "CREATED_AT_AZ":
          return compareDate(a.createdAt, b.createdAt, "asc");
        case "CREATED_AT_ZA":
        default:
          return compareDate(a.createdAt, b.createdAt, "desc");
      }
    });

    return sorted;
  }, [allTasks, statusFilter, taskSort]);

  useEffect(() => {
    dispatch(fetchProjectDetails(projectId));
  }, [dispatch, projectId]);

  useEffect(() => {
    if (!detailsLoading && currentProject && !projectError) {
      dispatch(fetchTasks(projectId));
    }
  }, [dispatch, projectId, currentProject, detailsLoading, projectError]);

  useEffect(() => {
    if (projectError !== "Forbidden: not a project member") {
      setRestrictedProjectPreview(null);
      return;
    }

    axios
      .get(`/api/projects/${projectId}/preview`)
      .then((res) => setRestrictedProjectPreview(res.data.data))
      .catch(() => setRestrictedProjectPreview(null));
  }, [projectError, projectId]);

  const handleFilterChange = (_, value) => {
    if (!value) return;
    dispatch(setStatusFilter(value));
    // No re-fetch — filter is applied in-memory from the cached task list
  };

  const handleEditTask = (task) => {
    setEditTask(task);
    setTaskDialogOpen(true);
  };

  const handleCloseTaskDialog = () => {
    setTaskDialogOpen(false);
    setEditTask(null);
  };

  const members = currentProject?.members || [];
  const userMembership = members.find((m) => m.userId === user?.id);
  const canManage = user?.role === "ADMIN" || userMembership?.role === "OWNER";
  const activeSortLabel =
    TASK_SORT_OPTIONS.find((option) => option.value === taskSort)?.label ||
    "Created At (Newest first)";

  if (detailsLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (projectError) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {projectError === "Forbidden: not a project member"
            ? "You do not have access to this project. Ask a member to grant you the appropriate permissions."
            : projectError}
        </Alert>
        {projectError === "Forbidden: not a project member" &&
          restrictedProjectPreview && (
            <Paper
              elevation={0}
              sx={{
                mb: 2,
                p: 2.5,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                {restrictedProjectPreview.name}
              </Typography>
              {restrictedProjectPreview.description ? (
                <Typography variant="body2" color="text.secondary">
                  {restrictedProjectPreview.description}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.disabled">
                  No project description.
                </Typography>
              )}
            </Paper>
          )}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push("/dashboard/projects")}
        >
          Back to Projects
        </Button>
      </Box>
    );
  }

  if (!currentProject) return null;

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Back button */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push("/dashboard/projects")}
        sx={{ mb: 3, color: "text.secondary", fontWeight: 500 }}
      >
        All Projects
      </Button>

      {/* Project header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
            mb: { xs: 1, sm: 0 },
          }}
        >
          <Box>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}
            >
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {currentProject.name}
              </Typography>
              {userMembership && (
                <Chip
                  label={userMembership.role}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    bgcolor:
                      userMembership.role === "OWNER" ? "#D4DE95" : "#BAC095",
                    color: "#3D4127",
                  }}
                />
              )}
            </Box>
            {currentProject.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ maxWidth: 600 }}
              >
                {currentProject.description}
              </Typography>
            )}
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setTaskDialogOpen(true)}
          >
            Add Task
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: { xs: 3, md: 4 },
          alignItems: "flex-start",
          flexDirection: { xs: "column", lg: "row" },
        }}
      >
        {/* Left: Task list */}
        <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          {/* Status filter */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              flexWrap: "wrap",
              mb: 2.5,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Tasks
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ ml: 1, fontWeight: 400 }}
              >
                ({tasks.length})
              </Typography>
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
                justifyContent: { xs: "flex-start", md: "flex-end" },
              }}
            >
              <Tooltip title={`Sort: ${activeSortLabel}`}>
                <IconButton
                  size="small"
                  onClick={(e) => setSortMenuAnchor(e.currentTarget)}
                  sx={{
                    border: "1px solid #D4DE95",
                    borderRadius: 1,
                    bgcolor: "background.paper",
                  }}
                >
                  <SortIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={sortMenuAnchor}
                open={Boolean(sortMenuAnchor)}
                onClose={() => setSortMenuAnchor(null)}
              >
                {TASK_SORT_OPTIONS.map((option) => (
                  <MenuItem
                    key={option.value}
                    selected={taskSort === option.value}
                    onClick={() => {
                      setTaskSort(option.value);
                      setSortMenuAnchor(null);
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Menu>
              <ToggleButtonGroup
                value={statusFilter}
                exclusive
                onChange={handleFilterChange}
                size="small"
                sx={{
                  "& .MuiToggleButton-root": {
                    fontSize: 12,
                    fontWeight: 600,
                    py: 0.4,
                    px: 1.5,
                    textTransform: "none",
                    border: "1px solid #D4DE95",
                    "&.Mui-selected": {
                      bgcolor: "#636B2F",
                      color: "#FFF88F",
                      "&:hover": { bgcolor: "#636B2F" },
                    },
                  },
                }}
              >
                {STATUS_FILTERS.map((f) => (
                  <ToggleButton key={f.value} value={f.value}>
                    {f.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Box>

          {tasksLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : tasks.length === 0 ? (
            <Paper
              variant="outlined"
              sx={{
                textAlign: "center",
                py: 6,
                borderStyle: "dashed",
                bgcolor: "transparent",
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {statusFilter === "ALL"
                  ? "No tasks yet."
                  : `No ${statusFilter.replace("_", " ").toLowerCase()} tasks.`}
              </Typography>
              {statusFilter === "ALL" && (
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => setTaskDialogOpen(true)}
                >
                  Create the first task
                </Button>
              )}
            </Paper>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                members={members}
                onEdit={handleEditTask}
                projectId={projectId}
              />
            ))
          )}
        </Box>

        {/* Right: Members panel */}
        <Box sx={{ width: { xs: "100%", lg: 280 }, flexShrink: { lg: 0 } }}>
          <Paper sx={{ p: 2.5, border: "1px solid #D4DE95" }} elevation={0}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 2,
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Members ({members.length})
              </Typography>
              {canManage && (
                <Tooltip title="Add member">
                  <IconButton
                    size="small"
                    onClick={() => setMemberDialogOpen(true)}
                  >
                    <PersonAddIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {members.map((member) => {
                const initials = member.user?.name
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase();
                const isCurrentUser = member.userId === user?.id;
                const canRemove = canManage && member.role !== "OWNER";

                return (
                  <Box
                    key={member.id}
                    sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                  >
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        fontSize: 12,
                        fontWeight: 700,
                        bgcolor: getAvatarColor(member.userId),
                      }}
                    >
                      {initials}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontSize: 13 }}
                        noWrap
                      >
                        {member.user?.name}
                        {isCurrentUser && (
                          <Typography
                            component="span"
                            variant="caption"
                            color="text.disabled"
                            sx={{ ml: 0.5 }}
                          >
                            (you)
                          </Typography>
                        )}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {member.role}
                      </Typography>
                    </Box>
                    {canRemove && (
                      <Tooltip title="Remove member">
                        <IconButton
                          size="small"
                          sx={{ p: 0.25 }}
                          onClick={() =>
                            dispatch(
                              removeMember({
                                projectId,
                                userId: member.userId,
                              }),
                            )
                          }
                        >
                          <PersonRemoveIcon
                            sx={{ fontSize: 16, color: "text.disabled" }}
                          />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Paper>

          {/* Project info */}
          <Paper
            sx={{ p: 2.5, border: "1px solid #D4DE95", mt: 2 }}
            elevation={0}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
              Project Info
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Owner
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontSize: 13 }}
                >
                  {currentProject.owner?.name}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Created
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontSize: 13 }}
                >
                  {new Date(currentProject.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    },
                  )}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Dialogs */}
      <TaskFormDialog
        open={taskDialogOpen}
        onClose={handleCloseTaskDialog}
        projectId={projectId}
        members={members}
        editTask={editTask}
      />
      <AddMemberDialog
        open={memberDialogOpen}
        onClose={() => setMemberDialogOpen(false)}
        projectId={projectId}
      />
    </Box>
  );
}
