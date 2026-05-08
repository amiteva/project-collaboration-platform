"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { loginUser } from "@/store/authSlice";
import axios from "axios";

export default function LoginPage() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [tab, setTab] = useState(0); // 0 = Sign In, 1 = Register
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser({ email, password }));
    if (!result.error) {
      window.location.href = "/dashboard";
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterLoading(true);
    try {
      await axios.post("/api/auth/register", { name, email, password });
      window.location.href = "/dashboard";
    } catch (err) {
      setRegisterError(err.response?.data?.error || "Registration failed");
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleTabChange = (_, newValue) => {
    setTab(newValue);
    setEmail("");
    setPassword("");
    setName("");
    setShowPw(false);
    setRegisterError(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F5F6EE",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 400 }}>
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              bgcolor: "#636B2F",
              borderRadius: "12px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 22,
              color: "#FFF88F",
              mb: 2,
            }}
          >
            C
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#3D4127" }}>
            {tab === 0 ? "Welcome back" : "Create an account"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {tab === 0 ? "Sign in to CollabHub" : "Join CollabHub"}
          </Typography>
        </Box>

        <Card>
          <Tabs value={tab} onChange={handleTabChange} variant="fullWidth">
            <Tab label="Sign In" />
            <Tab label="Register" />
          </Tabs>

          <CardContent sx={{ p: 3 }}>
            {tab === 0 ? (
              <Box
                component="form"
                onSubmit={handleLogin}
                sx={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                {error && <Alert severity="error">{error}</Alert>}

                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                  size="small"
                  autoFocus
                  required
                />

                <TextField
                  label="Password"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                  size="small"
                  required
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShowPw(!showPw)}
                          >
                            {showPw ? (
                              <VisibilityOffIcon fontSize="small" />
                            ) : (
                              <VisibilityIcon fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  // InputProps={{
                  //   endAdornment: (
                  //     <InputAdornment position="end">
                  //       <IconButton
                  //         size="small"
                  //         onClick={() => setShowPw(!showPw)}
                  //       >
                  //         {showPw ? (
                  //           <VisibilityOffIcon fontSize="small" />
                  //         ) : (
                  //           <VisibilityIcon fontSize="small" />
                  //         )}
                  //       </IconButton>
                  //     </InputAdornment>
                  //   ),
                  // }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  sx={{ py: 1.25, fontWeight: 700, mt: 0.5 }}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </Box>
            ) : (
              <Box
                component="form"
                onSubmit={handleRegister}
                sx={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                {registerError && (
                  <Alert severity="error">{registerError}</Alert>
                )}

                <TextField
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  fullWidth
                  size="small"
                  autoFocus
                  required
                />

                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                  size="small"
                  required
                />

                <TextField
                  label="Password"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                  size="small"
                  required
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShowPw(!showPw)}
                          >
                            {showPw ? (
                              <VisibilityOffIcon fontSize="small" />
                            ) : (
                              <VisibilityIcon fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  // InputProps={{
                  //   endAdornment: (
                  //     <InputAdornment position="end">
                  //       <IconButton
                  //         size="small"
                  //         onClick={() => setShowPw(!showPw)}
                  //       >
                  //         {showPw ? (
                  //           <VisibilityOffIcon fontSize="small" />
                  //         ) : (
                  //           <VisibilityIcon fontSize="small" />
                  //         )}
                  //       </IconButton>
                  //     </InputAdornment>
                  //   ),
                  // }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={registerLoading}
                  sx={{ py: 1.25, fontWeight: 700, mt: 0.5 }}
                >
                  {registerLoading ? "Creating account..." : "Create Account"}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Demo credentials — only shown on Sign In tab */}
        {tab === 0 && (
          <Box
            sx={{
              mt: 3,
              p: 2,
              bgcolor: "#fff",
              borderRadius: 2,
              border: "1px solid #E5E7EB",
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "text.secondary",
                display: "block",
                mb: 1,
              }}
            >
              DEMO ACCOUNTS
            </Typography>
            {[
              { email: "aleks@email.com", role: "Admin" },
              { email: "katerina@email.com", role: "Owner – API Integration" },
              { email: "zoran@email.com", role: "Owner – Mobile App" },
              { email: "filip@email.com", role: "Member only" },
            ].map((acc) => (
              <Box
                key={acc.email}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  py: 0.5,
                  cursor: "pointer",
                  "&:hover": { opacity: 0.7 },
                }}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword("password123");
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontFamily: "monospace", color: "#636B2F" }}
                >
                  {acc.email}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  {acc.role}
                </Typography>
              </Box>
            ))}
            <Typography
              variant="caption"
              color="text.disabled"
              sx={{ display: "block", mt: 0.5 }}
            >
              Password for all: password123 — click to autofill
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
