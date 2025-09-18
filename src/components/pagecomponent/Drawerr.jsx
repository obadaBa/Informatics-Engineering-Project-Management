import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  Avatar,
  Typography,
  useTheme,
  Button,
} from "@mui/material";
import { motion } from "framer-motion";
import GroupIcon from "@mui/icons-material/Group";
import CampaignIcon from "@mui/icons-material/Campaign";
import StorageIcon from "@mui/icons-material/Storage";
import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom"; 
import { createTheme, ThemeProvider } from "@mui/material/styles";
import img from "../../Assets/جامعتي.svg";
import iconhome from "../../Assets/house-6-fill.svg";
import iconstack from "../../Assets/stack-2.svg";
import iconhanshake from "../../Assets/handshake-2.svg";
import Cookies from "universal-cookie";
import avatar from "../../Assets/rawan.jpg";
import { showErrorToast, showSuccessToast } from "../../Util/toastService";
import { LOGOUT } from "../../Api/api";
import { Axios } from "../../Api/axios";
import { useMutation } from "@tanstack/react-query";

export default function Drawerr({
  mobileOpen,
  setIsClosing,
  setMobileOpen,
  drawerWidth,
  container,
  setOpenPub,
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(1);
  const theme = useTheme();
  const nav = useNavigate();
  const location = useLocation();
  const cookie = new Cookies();
  const name = cookie.get("name");
  console.log("name" + name);
  const logoutMutation = useMutation({
    mutationKey: ["logout"],
    mutationFn: async () => {
      const res = await Axios.get(`${LOGOUT}`);
      return res.data;
    },
  });
  const handleLogout = () => {
    logoutMutation.mutate(null, {
      onSuccess: (response) => {
        showSuccessToast(response?.body || "تم التأكيد بنجاح");
        cookie.remove("token");
        nav("/login");
      },
      onError: (error) => {
        console.error(error);
        showErrorToast(
          (error.response?.data?.title || "خطأ") +
            " : " +
            (error.response?.data?.body || "حدث خطأ غير متوقع")
        );
      },
    });
  };
  const customTheme = createTheme({
    direction: "rtl",
    palette: {
      mode: theme.palette.mode,
      primary: {
        main: "#29B6F6",
        light: "#E3F2FD",
      },
    },
    typography: {
      fontFamily: "FF Hekaya Light",
    },
  });

  
  React.useEffect(() => {
    switch (location.pathname) {
      case "/UserMangment":
        setSelectedIndex(2);
        break;
      case "/":
        setSelectedIndex(1);
        break;
      case "/ProjectMangment":
        setSelectedIndex(3);
        break;
      case "/groupMangment":
        setSelectedIndex(4);
        break;
      case "/manageAds":
        setSelectedIndex(5);
        break;
      case "/managegrade":
        setSelectedIndex(6);
        break;
      default:
        setSelectedIndex(1);
    }
  }, [location.pathname]);

  const handleListItemClick = (event, index) => {
    setSelectedIndex(index);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const drawer = (
    <div
      dir="rtl"
      style={{
        backgroundColor: theme.palette.mode === "dark" ? "#3F3F3F" : "#F1F1F1",
        height: "100%",
        fontFamily: "FF Hekaya Light",
      }}
    >
      <Box
        sx={{
          p: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
          <Typography
            variant="h4"
            component="div"
            sx={{
              fontWeight: "medium",
              fontFamily: "FF Hekaya Light",
            }}
          >
            <span
              style={{
                color: theme.palette.mode === "dark" ? "#81D4FA" : "#29B6F6",
              }}
            >
              ج
            </span>
            <span
              style={{
                color: theme.palette.mode === "dark" ? "#FFFFFF" : "#000",
              }}
            >
              امعتي
            </span>
          </Typography>
          <img
            src={img}
            alt="logo"
            style={{
              width: 45,
              height: 45,
              filter:
                "invert(46%) sepia(98%) saturate(1576%) hue-rotate(190deg) brightness(99%) contrast(98%)",
            }}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 1,
            justifyContent: "center",
            width: "100%",
          }}
        >
          <Avatar
            component="button"
            alt={name}
            src={avatar}
            sx={{
              width: 65,
              height: 65,
              border: "none",
            }}
            /*  onClick={() => setOpenPub(true)} */
          />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "start",
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: "medium",
                fontSize: "20px",
                mb: 0,
              }}
            >
              {name}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: "16px",
              }}
            >
              رئيس قسم البرمجيات
            </Typography>
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          bgcolor: theme.palette.mode === "dark" ? "#FFFFFF" : "black",
          height: "2px",
          width: "70%",
          mr: "14%",
        }}
      ></Box>
      <List component="nav" sx={{ mt: 2, px: 2 }}>
        <Box
          sx={{
            position: "relative",
            "& .MuiListItemButton-root": {
              borderRadius: "16px",
              height: "40px",
              mb: 1,
              padding: "0 16px",
              position: "relative",
              zIndex: 2,
              transition: "all 0.3s ease",
              "& .MuiListItemIcon-root": {
                minWidth: "unset",
                marginLeft: "12px",
                "& img": {
                  filter:
                    theme.palette.mode === "dark"
                      ? "brightness(0) invert(1)"
                      : "invert(54%) sepia(0%) saturate(0%) hue-rotate(251deg) brightness(92%) contrast(93%)",
                  width: "22px",
                  height: "22px",
                },
                "& svg": {
                  color: theme.palette.mode === "dark" ? "#FFFFFF" : "#898989",
                  fontSize: "22px",
                },
              },
              "& p": {
                color: theme.palette.mode === "dark" ? "#FFFFFF" : "#898989",
                margin: 0,
                fontSize: "17px",
                fontFamily: "FF Hekaya Light",
                fontWeight: 500,
              },
              "&:hover:not(.Mui-selected)": {
                backgroundColor:
                  theme.palette.mode === "dark" ? "#81D4FA" : "#29B6F6",
                "& .MuiListItemIcon-root": {
                  "& img": {
                    filter:
                      theme.palette.mode === "dark"
                        ? "brightness(0) !important"
                        : "brightness(0) invert(1) !important",
                  },
                  "& svg": {
                    color:
                      theme.palette.mode === "dark" ? "#000000" : "#FFFFFF",
                  },
                },
                "& p": {
                  color: theme.palette.mode === "dark" ? "#000000" : "#FFFFFF",
                },
              },
              "&.Mui-selected": {
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? "#81D4FA !important"
                    : "#29B6F6 !important",
                "& .MuiListItemIcon-root": {
                  "& img": {
                    filter:
                      theme.palette.mode === "dark"
                        ? "brightness(0) !important"
                        : "brightness(0) invert(1) !important",
                  },
                  "& svg": {
                    color:
                      theme.palette.mode === "dark" ? "#000000" : "#FFFFFF",
                  },
                },
                "& p": {
                  color: theme.palette.mode === "dark" ? "#000000" : "#FFFFFF",
                },
              },
            },
          }}
        >
          <motion.div
            className="selection-background"
            animate={{
              y: (selectedIndex - 1) * 48,
            }}
            initial={false}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            style={{
              position: "absolute",
              width: "100%",
              height: "40px",
              borderRadius: "50px",
              backgroundColor:
                theme.palette.mode === "dark" ? "#81D4FA" : "#29B6F6",
              zIndex: 1,
              top: 0,
            }}
          />
          <ListItemButton
            component={NavLink}
            to="/"
            selected={selectedIndex === 1}
            onClick={(event) => handleListItemClick(event, 1)}
          >
            <ListItemIcon>
              <img
                src={iconhome}
                alt="iconhome"
                style={{
                  width: 22,
                  height: 22,
                }}
              />
            </ListItemIcon>
            <p>رئيسية</p>
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/UserMangment"
            selected={selectedIndex === 2}
            onClick={(event) => handleListItemClick(event, 2)}
          >
            <ListItemIcon>
              <GroupIcon />
            </ListItemIcon>
            <p>إدارة المستخدمين</p>
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/ProjectMangment"
            selected={selectedIndex === 3}
            onClick={(event) => handleListItemClick(event, 3)}
          >
            <ListItemIcon>
              <img
                src={iconstack}
                alt="iconstack"
                style={{
                  width: 19,
                  height: 19,
                }}
              />
            </ListItemIcon>
            <p>إدارة المشروع</p>
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/groupMangment"
            selected={selectedIndex === 4}
            onClick={(event) => handleListItemClick(event, 4)}
          >
            <ListItemIcon>
              <img
                src={iconhanshake}
                alt="iconhandshake"
                style={{
                  width: 19,
                  height: 19,
                }}
              />
            </ListItemIcon>
            <p>إدارة الغروبات</p>
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/manageAds"
            selected={selectedIndex === 5}
            onClick={(event) => handleListItemClick(event, 5)}
          >
            <ListItemIcon>
              <CampaignIcon />
            </ListItemIcon>
            <p>إدارة الإعلانات</p>
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/managegrade"
            selected={selectedIndex === 6}
            onClick={(event) => handleListItemClick(event, 6)}
          >
            <ListItemIcon>
              <StorageIcon />
            </ListItemIcon>
            <p>إدارة العلامات</p>
          </ListItemButton>
        </Box>
      </List>
      <Button
        onClick={handleLogout}
        variant="contained"
        sx={{
          mt: "200px",
          width: "59%",
          pt: "2px",
          pb: "2px",
          fontSize: "20px",
          bgcolor: theme.palette.home.red,
          color: "white",
          mr: "40px",
        }}
      >
        تسجيل الخروج
      </Button>
    </div>
  );

  return (
    <>
      <ThemeProvider theme={customTheme}>
        <Box>
          <Drawer
            container={container}
            variant="temporary"
            anchor="right"
            open={mobileOpen}
            onTransitionEnd={handleDrawerTransitionEnd}
            onClose={handleDrawerClose}
            sx={{
              display: { xs: "block", sm: "none" },
              "& .MuiDrawer-paper": {
                boxSizing: "border-box",
                width: drawerWidth,
                backgroundColor:
                  theme.palette.mode === "dark" ? "#3F3F3F" : "#F1F1F1",
              },
            }}
            slotProps={{
              root: {
                keepMounted: true,
              },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="permanent"
            anchor="right"
            sx={{
              display: { xs: "none", sm: "block" },
              "& .MuiDrawer-paper": {
                boxSizing: "border-box",
                width: drawerWidth,
                backgroundColor:
                  theme.palette.mode === "dark" ? "#3F3F3F" : "#F1F1F1",
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>
      </ThemeProvider>
    </>
  );
}
