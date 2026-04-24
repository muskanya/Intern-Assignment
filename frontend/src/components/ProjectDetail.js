import React, { useEffect, useState, useCallback } from "react";
import {
  Container,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Stack,
  Collapse,
  IconButton,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import axios from "axios";

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [stories, setStories] = useState([]);
  const [expandedStory, setExpandedStory] = useState(null);
  const [tasks, setTasks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [newStory, setNewStory] = useState({
    title: "",
    description: "",
    status: "To Do",
  });
  const [taskForm, setTaskForm] = useState({
    id: null,
    title: "",
    description: "",
    priority: "Medium",
    status: "To Do",
  });
  const navigate = useNavigate();

  const fetchProjectData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const storiesRes = await axios.get(`/api/projects/${id}/stories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStories(Array.isArray(storiesRes.data) ? storiesRes.data : []);

      // Fetch tasks for each story
      const tasksMap = {};
      for (const story of storiesRes.data) {
        try {
          const tasksRes = await axios.get(`/api/tasks/story/${story.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          tasksMap[story.id] = Array.isArray(tasksRes.data)
            ? tasksRes.data
            : [];
        } catch (err) {
          tasksMap[story.id] = [];
        }
      }
      setTasks(tasksMap);
    } catch (err) {
      const message = err.response?.data?.error || "Failed to fetch project";
      setError(message);
      if (err.response?.status === 403) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (id) fetchProjectData();
  }, [id, fetchProjectData]);

  const handleCreateStory = async () => {
    if (!newStory.title.trim()) {
      setError("Story title is required");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(`/api/projects/${id}/stories`, newStory, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDialogOpen(false);
      setNewStory({ title: "", description: "", status: "To Do" });
      await fetchProjectData();
    } catch (err) {
      const message = err.response?.data?.error || "Failed to create story";
      setError(message);
    }
  };

  const openTaskDialog = (storyId, task = null) => {
    setSelectedStoryId(storyId);
    if (task) {
      setTaskForm({
        id: task.id,
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "Medium",
        status: task.status || "To Do",
      });
    } else {
      setTaskForm({
        id: null,
        title: "",
        description: "",
        priority: "Medium",
        status: "To Do",
      });
    }
    setTaskDialogOpen(true);
  };

  const closeTaskDialog = () => {
    setTaskDialogOpen(false);
    setTaskForm({
      id: null,
      title: "",
      description: "",
      priority: "Medium",
      status: "To Do",
    });
    setSelectedStoryId(null);
  };

  const handleSaveTask = async () => {
    if (!taskForm.title.trim() || !selectedStoryId) {
      setError("Task title is required");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (taskForm.id) {
        await axios.put(
          `/api/tasks/${taskForm.id}`,
          {
            title: taskForm.title,
            description: taskForm.description,
            status: taskForm.status,
            priority: taskForm.priority,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        await axios.post(
          `/api/tasks`,
          { ...taskForm, story_id: selectedStoryId },
          { headers: { Authorization: `Bearer ${token}` } },
        );
      }
      closeTaskDialog();
      await fetchProjectData();
    } catch (err) {
      const message = err.response?.data?.error || "Failed to save task";
      setError(message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchProjectData();
    } catch (err) {
      const message = err.response?.data?.error || "Failed to delete task";
      setError(message);
    }
  };

  const toggleStoryExpand = (storyId) => {
    setExpandedStory(expandedStory === storyId ? null : storyId);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "error";
      case "Medium":
        return "warning";
      case "Low":
        return "success";
      default:
        return "default";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "To Do":
        return "default";
      case "In Progress":
        return "warning";
      case "Done":
        return "success";
      default:
        return "default";
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h4" component="h1">
            Project Details
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button variant="contained" onClick={() => setDialogOpen(true)}>
              + New Story
            </Button>
            <Button variant="outlined" onClick={() => navigate("/")}>
              Back
            </Button>
          </Stack>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            <CircularProgress />
          </Box>
        ) : stories.length === 0 ? (
          <Card>
            <CardContent>
              <Typography variant="body1" align="center" sx={{ py: 3 }}>
                No user stories yet. Create your first story!
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <List sx={{ width: "100%" }}>
              {stories.map((story, index) => (
                <div key={story.id}>
                  <ListItem
                    disablePadding
                    secondaryAction={
                      <IconButton
                        edge="end"
                        onClick={() => toggleStoryExpand(story.id)}
                      >
                        <ExpandMoreIcon
                          sx={{
                            transform:
                              expandedStory === story.id
                                ? "rotate(180deg)"
                                : "rotate(0deg)",
                            transition: "transform 0.3s",
                          }}
                        />
                      </IconButton>
                    }
                  >
                    <ListItemButton onClick={() => toggleStoryExpand(story.id)}>
                      <ListItemText
                        primary={
                          <Typography variant="h6">{story.title}</Typography>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                              {story.description}
                            </Typography>
                            <Chip
                              label={story.status}
                              size="small"
                              color={getStatusColor(story.status)}
                              sx={{ mt: 1 }}
                            />
                          </>
                        }
                      />
                    </ListItemButton>
                  </ListItem>

                  <Collapse in={expandedStory === story.id}>
                    <Box sx={{ pl: 4, pr: 2, py: 2, bgcolor: "#f9f9f9" }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 2,
                        }}
                      >
                        <Typography variant="subtitle2">Tasks</Typography>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => openTaskDialog(story.id)}
                        >
                          + Add Task
                        </Button>
                      </Box>

                      {tasks[story.id] && tasks[story.id].length > 0 ? (
                        <List sx={{ bgcolor: "white", borderRadius: 1 }}>
                          {tasks[story.id].map((task, taskIndex) => (
                            <div key={task.id}>
                              <ListItem
                                secondaryAction={
                                  <>
                                    <IconButton
                                      edge="end"
                                      onClick={() =>
                                        openTaskDialog(story.id, task)
                                      }
                                    >
                                      <EditIcon />
                                    </IconButton>
                                    <IconButton
                                      edge="end"
                                      onClick={() => handleDeleteTask(task.id)}
                                    >
                                      <DeleteIcon color="error" />
                                    </IconButton>
                                  </>
                                }
                              >
                                <ListItemText
                                  primary={task.title}
                                  secondary={
                                    <>
                                      <Typography variant="body2">
                                        {task.description}
                                      </Typography>
                                      <Box
                                        sx={{ mt: 1, display: "flex", gap: 1 }}
                                      >
                                        <Chip
                                          label={task.status}
                                          size="small"
                                          color={getStatusColor(task.status)}
                                        />
                                        <Chip
                                          label={task.priority}
                                          size="small"
                                          color={getPriorityColor(
                                            task.priority,
                                          )}
                                        />
                                      </Box>
                                    </>
                                  }
                                />
                              </ListItem>
                              {taskIndex < tasks[story.id].length - 1 && (
                                <Divider />
                              )}
                            </div>
                          ))}
                        </List>
                      ) : (
                        <Typography
                          variant="body2"
                          sx={{ py: 2, color: "#999" }}
                        >
                          No tasks yet. Add one to get started!
                        </Typography>
                      )}
                    </Box>
                  </Collapse>

                  {index < stories.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          </Card>
        )}
      </Box>

      {/* Create Story Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>New User Story</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            value={newStory.title}
            onChange={(e) =>
              setNewStory({ ...newStory, title: e.target.value })
            }
            margin="normal"
            placeholder="As a user, I want to..."
          />
          <TextField
            fullWidth
            label="Description"
            value={newStory.description}
            onChange={(e) =>
              setNewStory({ ...newStory, description: e.target.value })
            }
            margin="normal"
            multiline
            rows={3}
            placeholder="Additional details..."
          />
          <TextField
            fullWidth
            label="Status"
            select
            value={newStory.status}
            onChange={(e) =>
              setNewStory({ ...newStory, status: e.target.value })
            }
            margin="normal"
            SelectProps={{ native: true }}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateStory} variant="contained">
            Create Story
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Task Dialog */}
      <Dialog
        open={taskDialogOpen}
        onClose={closeTaskDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{taskForm.id ? "Edit Task" : "New Task"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            value={taskForm.title}
            onChange={(e) =>
              setTaskForm({ ...taskForm, title: e.target.value })
            }
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={taskForm.description}
            onChange={(e) =>
              setTaskForm({ ...taskForm, description: e.target.value })
            }
            margin="normal"
            multiline
            rows={2}
          />
          <TextField
            fullWidth
            label="Status"
            select
            value={taskForm.status}
            onChange={(e) =>
              setTaskForm({ ...taskForm, status: e.target.value })
            }
            margin="normal"
            SelectProps={{ native: true }}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </TextField>
          <TextField
            fullWidth
            label="Priority"
            select
            value={taskForm.priority}
            onChange={(e) =>
              setTaskForm({ ...taskForm, priority: e.target.value })
            }
            margin="normal"
            SelectProps={{ native: true }}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeTaskDialog}>Cancel</Button>
          <Button onClick={handleSaveTask} variant="contained">
            {taskForm.id ? "Update Task" : "Create Task"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProjectDetail;
