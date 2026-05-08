"use client";

import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { createTask, updateTask } from "@/store/tasksSlice";

const STATUSES = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "TODO",
  assignedToUserId: "",
  dueDate: "",
  estimatedTime: "",
};

export default function TaskFormDialog({
  open,
  onClose,
  projectId,
  members,
  editTask,
}) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title || "",
        description: editTask.description || "",
        status: editTask.status || "TODO",
        assignedToUserId: editTask.assignedToUserId || "",
        dueDate: editTask.dueDate ? editTask.dueDate.split("T")[0] : "",
        estimatedTime: editTask.estimatedTime ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError("");
  }, [editTask, open]);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Task title is required");
      return;
    }
    setLoading(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      status: form.status,
      assignedToUserId: form.assignedToUserId || null,
      dueDate: form.dueDate || null,
      estimatedTime: form.estimatedTime ? parseFloat(form.estimatedTime) : null,
    };

    let result;
    if (editTask) {
      result = await dispatch(updateTask({ taskId: editTask.id, ...payload }));
    } else {
      result = await dispatch(createTask({ projectId, ...payload }));
    }

    setLoading(false);

    if (result.error) {
      setError(result.payload || "Something went wrong");
    } else {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>
        {editTask ? "Edit Task" : "Create New Task"}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}
        >
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Title *"
            value={form.title}
            onChange={set("title")}
            fullWidth
            size="small"
            autoFocus
          />

          <TextField
            label="Description"
            value={form.description}
            onChange={set("description")}
            fullWidth
            size="small"
            multiline
            rows={3}
          />

          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={form.status}
                onChange={set("status")}
                label="Status"
              >
                {STATUSES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel>Assignee</InputLabel>
              <Select
                value={form.assignedToUserId}
                onChange={set("assignedToUserId")}
                label="Assignee"
              >
                <MenuItem value="">Unassigned</MenuItem>
                {members?.map((m) => (
                  <MenuItem key={m.userId} value={m.userId}>
                    {m.user?.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
            <TextField
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={set("dueDate")}
              size="small"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              label="Estimated Time (hours)"
              type="number"
              value={form.estimatedTime}
              onChange={set("estimatedTime")}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 0.5 } }}
              // inputProps={{ min: 0, step: 0.5 }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? "Saving..." : editTask ? "Save Changes" : "Create Task"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
