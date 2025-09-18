import { Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Login from "./Auth/Login";
import { useState } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import ResetPassword from "./Auth/RestPassword";
import { AnimatePresence, motion } from "framer-motion";
import SharedBackgroundImage from "./components/authcomponents/SharedBackgroundImage";
import ConfarmPassword from "./Auth/confarmPassword";
import CreatNewPassword from "./Auth/CreatNewPassword";
import Root from "./Pages/Root";
import Home from "./Pages/Home";
import { createAppTheme } from "./theme/theme";
import UserMangment from "./Pages/UserMangment";
import ProjectMangment from "./Pages/ProjectMangment";
import GroupMangment from "./Pages/GroupMangment";
import GroupDetails from "./Pages/GroupDetails";
import RequierAuth from "./Auth/RequierAuth";
import ManageAds from "./Pages/ManageAds";
import GradeManagement from "./Pages/GradeManagement";

function App() {
  const [mode, setMyMode] = useState(
    localStorage.getItem("currentMode") === null
      ? "light"
      : localStorage.getItem("currentMode") === "light"
      ? "light"
      : "dark"
  );

  const darkTheme = createAppTheme(mode);

  const location = useLocation();

  return (
    <>
      <ToastContainer />
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        <div className="App">
          <SharedBackgroundImage />

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -60 }}
              transition={{ duration: 0.9 }}
            >
              <Routes location={location} key={location.pathname}>
                <Route path="/login" element={<Login mode={mode} />} />
                <Route
                  path="/restpassword"
                  element={<ResetPassword mode={mode} />}
                />
                <Route
                  path="/confarmPassword"
                  element={<ConfarmPassword mode={mode} />}
                />
                <Route
                  path="/creatnewPassword"
                  element={<CreatNewPassword mode={mode} />}
                />

                <Route path="/" element={<Root />}>
                  <Route element={<RequierAuth />}>
                    <Route index element={<Home setMyMode={setMyMode} />} />
                    <Route path="/UserMangment" element={<UserMangment />} />
                    <Route
                      path="/ProjectMangment"
                      element={<ProjectMangment />}
                    />
                    <Route path="/groupMangment" element={<GroupMangment  mode={mode}/>} />
                    <Route path="/manageAds" element={<ManageAds />} />
                     <Route path="/managegrade" element={<GradeManagement/>} />
                  </Route>
                </Route>

                <Route path="/groupdetails" element={<GroupDetails />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
      </ThemeProvider>
    </>
  );
}

export default App;
