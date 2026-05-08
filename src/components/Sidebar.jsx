"use client";

import { useDispatch, useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  Chip,
  Drawer,
  IconButton,
  Tooltip,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import FolderIcon from "@mui/icons-material/Folder";
import PeopleIcon from "@mui/icons-material/People";
import LogoutIcon from "@mui/icons-material/Logout";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import BrightnessAutoIcon from "@mui/icons-material/BrightnessAuto";
import { logoutUser } from "@/store/authSlice";
import { setThemeMode } from "@/store/themeSlice";
import { getAvatarColor } from "@/utils/avatarColor";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: <DashboardIcon /> },
  { label: "Projects", href: "/dashboard/projects", icon: <FolderIcon /> },
  { label: "Members", href: "/dashboard/members", icon: <PeopleIcon /> },
];

const DRAWER_WIDTH = 240;

const THEME_CYCLE = { system: "light", light: "dark", dark: "system" };
const THEME_ICONS = {
  system: <BrightnessAutoIcon fontSize="small" />,
  light: <LightModeIcon fontSize="small" />,
  dark: <DarkModeIcon fontSize="small" />,
};
const THEME_LABELS = {
  system: "System theme",
  light: "Light mode",
  dark: "Dark mode",
};

// Sidebar is always the same color — same in light and dark mode
const SB = "#d7d3c6";
const SB_TEXT = "#3D4127";
const SB_TEXT_MUTED = "rgba(23, 24, 19, 0.55)";
const SB_ACTIVE = "rgba(61,65,39,0.12)";
const SB_HOVER = "rgba(61,65,39,0.07)";
const SB_DIVIDER = "rgba(61,65,39,0.15)";

function SidebarContent({ onNav }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const user = useSelector((s) => s.auth.user);
  const themeMode = useSelector((s) => s.theme.mode);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    router.push("/login");
  };

  const handleNav = (href) => {
    if (onNav) onNav();
    router.push(href);
  };

  const handleThemeToggle = () => {
    const next = THEME_CYCLE[themeMode];
    dispatch(setThemeMode(next));
    localStorage.setItem("themeMode", next);
  };

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Box
      sx={{
        width: DRAWER_WIDTH,
        bgcolor: SB,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Box
        onClick={() => router.push("/dashboard")}
        sx={{
          px: 3, py: 2.5, display: "flex", alignItems: "center", gap: 1.5,
          cursor: "pointer",
          "&:hover": { opacity: 0.8 },
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            bgcolor: "#517e3a",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 16,
            color: "#ffffff",
          }}
        >
          C
        </Box>
        <Typography
          variant="subtitle1"
          sx={{ color: SB_TEXT, fontWeight: 700, letterSpacing: "-0.3px" }}
        >
          CollabHub
        </Typography>
      </Box>

      <Divider sx={{ borderColor: SB_DIVIDER }} />

      {/* User info */}
      <Box sx={{ px: 2, py: 2 }}>
        <Box
          onClick={() => { if (onNav) onNav(); router.push("/dashboard/my-profile"); }}
          sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1, cursor: "pointer", borderRadius: "6px", "&:hover": { bgcolor: SB_HOVER } }}
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: getAvatarColor(user?.id),
              fontSize: 13,
              fontWeight: 700,
              color: "white",
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: SB_TEXT,
                fontSize: 13,
                fontWeight: 600,
                lineHeight: 1.3,
              }}
              noWrap
            >
              {user?.name}
            </Typography>
            <Chip
              label={user?.role}
              size="small"
              sx={{
                height: 16,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: "rgba(99,107,47,0.15)",
                color: "#636B2F",
                "& .MuiChip-label": { px: 0.75 },
              }}
            />
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: SB_DIVIDER }} />

      {/* Nav items */}
      <List sx={{ flex: 1, pt: 1 }}>
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <ListItem key={item.href} disablePadding sx={{ px: 1, mb: 0.25 }}>
              <ListItemButton
                onClick={() => handleNav(item.href)}
                sx={{
                  borderRadius: "6px",
                  bgcolor: active ? SB_ACTIVE : "transparent",
                  "&:hover": { bgcolor: SB_HOVER },
                  py: 0.75,
                  px: 1.5,
                }}
              >
                <ListItemIcon
                  sx={{ color: active ? SB_TEXT : SB_TEXT_MUTED, minWidth: 36 }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: active ? 600 : 400,
                    color: active ? SB_TEXT : SB_TEXT_MUTED,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Dark mode toggle + Logout */}
      <Divider sx={{ borderColor: SB_DIVIDER }} />
      <Box sx={{ p: 1 }}>
        {/* Theme toggle row */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 1.5,
            py: 0.5,
            mb: 0.25,
          }}
        >
          <Typography sx={{ fontSize: 13, color: SB_TEXT_MUTED }}>
            {THEME_LABELS[themeMode]}
          </Typography>
          <Tooltip title={`Switch to ${THEME_LABELS[THEME_CYCLE[themeMode]]}`}>
            <IconButton
              size="small"
              onClick={handleThemeToggle}
              sx={{ color: SB_TEXT_MUTED, "&:hover": { color: SB_TEXT } }}
            >
              {THEME_ICONS[themeMode]}
            </IconButton>
          </Tooltip>
        </Box>

        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: "6px",
            py: 0.75,
            px: 1.5,
            "&:hover": { bgcolor: SB_HOVER },
          }}
        >
          <ListItemIcon sx={{ color: SB_TEXT_MUTED, minWidth: 36 }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            slotProps={{ primary: { sx: { fontSize: 14, color: SB_TEXT_MUTED } } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onMobileClose }) {
  return (
    <>
      {/* Mobile: temporary drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
          },
        }}
      >
        <SidebarContent onNav={onMobileClose} />
      </Drawer>

      {/* Desktop: permanent drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
          },
        }}
        open
      >
        <SidebarContent />
      </Drawer>
    </>
  );
}
