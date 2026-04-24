import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Divider,
  Paper,
} from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [testUsers, setTestUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch test users for demo purposes
    const fetchTestUsers = async () => {
      try {
        const res = await axios.get("/api/auth/test-users");
        setTestUsers(res.data.testUsers);
      } catch (err) {
        console.log("Could not fetch test users");
      }
    };
    fetchTestUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("/api/auth/login", {
        email,
        password,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data.user.id);
      localStorage.setItem("userEmail", res.data.user.email);
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.error || "Login failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleTestUserLogin = async (testEmail, testPassword) => {
    setError("");
    setLoading(true);
    setEmail(testEmail);

    try {
      const res = await axios.post("/api/auth/login", {
        email: testEmail,
        password: testPassword,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data.user.id);
      localStorage.setItem("userEmail", res.data.user.email);
      navigate("/");
    } catch (err) {
      const message = err.response?.data?.error || "Login failed";
      setError(message);
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Card elevation={3}>
          <CardContent>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              align="center"
              sx={{ mb: 3 }}
            >
              Agile Management Tool
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                required
                disabled={loading}
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                required
                disabled={loading}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : "Login"}
              </Button>
            </form>

            <Box sx={{ mb: 2 }}>
              <Button
                fullWidth
                onClick={() => navigate("/register")}
                variant="text"
                disabled={loading}
              >
                Don't have an account? Register here
              </Button>
            </Box>

            {testUsers.length > 0 && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography
                  variant="subtitle2"
                  gutterBottom
                  sx={{ mb: 2, textAlign: "center" }}
                >
                  🔧 Test Accounts (Demo)
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                  {testUsers.map((user) => (
                    <Box key={user.email} sx={{ mb: 1.5 }}>
                      <Typography
                        variant="caption"
                        display="block"
                        sx={{ mb: 0.5 }}
                      >
                        <strong>{user.name}</strong> • {user.email}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        fullWidth
                        onClick={() =>
                          handleTestUserLogin(user.email, user.password)
                        }
                        disabled={loading}
                      >
                        Login as {user.name.split(" ")[0]}
                      </Button>
                    </Box>
                  ))}
                </Paper>
              </>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default Login;
