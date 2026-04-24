import React, { useState } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Card,
  CardContent,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const NewProject = () => {
  const [project, setProject] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!project.name.trim()) {
      setError("Project name is required");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("/api/projects", project, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Navigate to dashboard to see the project in the list
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.error || "Failed to create project";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom>
              Create New Project
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Project Name"
                value={project.name}
                onChange={(e) =>
                  setProject({ ...project, name: e.target.value })
                }
                margin="normal"
                required
                disabled={loading}
                placeholder="e.g., Website Redesign"
              />
              <TextField
                fullWidth
                label="Description"
                value={project.description}
                onChange={(e) =>
                  setProject({ ...project, description: e.target.value })
                }
                margin="normal"
                multiline
                rows={4}
                disabled={loading}
                placeholder="Describe your project..."
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : "Create Project"}
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={() => navigate("/")}
                sx={{ mt: 2 }}
                disabled={loading}
              >
                Cancel
              </Button>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default NewProject;
