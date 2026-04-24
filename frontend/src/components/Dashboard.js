import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Divider,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editProject, setEditProject] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
    else {
      fetchProjects();
    }
  }, [navigate]);

  const fetchProjects = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      const message = err.response?.data?.error || "Failed to fetch projects";
      setError(message);
      setProjects([]);
      if (err.response?.status === 403) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProjects(projects.filter((p) => p.id !== id));
      } catch (err) {
        alert("Failed to delete project");
      }
    }
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`/api/projects/${editProject.id}`, editProject, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEditProject(null);
      fetchProjects();
    } catch (err) {
      alert("Failed to update project");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    navigate("/login");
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
            My Projects
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              onClick={() => navigate("/projects/new")}
            >
              + New Project
            </Button>
            <Button variant="outlined" onClick={handleLogout}>
              Logout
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
        ) : projects.length === 0 ? (
          <Card>
            <CardContent>
              <Typography variant="body1" align="center" sx={{ py: 3 }}>
                No projects yet. Create your first project to get started!
              </Typography>
              <Box sx={{ textAlign: "center" }}>
                <Button
                  variant="contained"
                  onClick={() => navigate("/projects/new")}
                >
                  Create Your First Project
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <List sx={{ width: "100%" }}>
              {projects.map((project, index) => (
                <div key={project.id}>
                  <ListItem
                    disablePadding
                    secondaryAction={
                      <>
                        <IconButton
                          edge="end"
                          onClick={() => setEditProject(project)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          onClick={(e) => handleDelete(e, project.id)}
                        >
                          <DeleteIcon color="error" />
                        </IconButton>
                      </>
                    }
                  >
                    <ListItemButton
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      <ListItemText
                        primary={
                          <Typography variant="h6">{project.name}</Typography>
                        }
                        secondary={project.description}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < projects.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          </Card>
        )}
      </Box>

      {/* Edit Project Dialog */}
      <Dialog open={!!editProject} onClose={() => setEditProject(null)}>
        <DialogTitle>Edit Project</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={editProject?.name || ""}
            onChange={(e) =>
              setEditProject({ ...editProject, name: e.target.value })
            }
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={editProject?.description || ""}
            onChange={(e) =>
              setEditProject({ ...editProject, description: e.target.value })
            }
            margin="normal"
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditProject(null)}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard;