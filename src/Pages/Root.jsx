import { Box } from "@mui/material";
import { useState } from "react";
import PropTypes from "prop-types";
import Drawerr from "../components/pagecomponent/Drawerr";
import { Outlet } from "react-router-dom";
import Profile from "../Pub_up/Profile";
const drawerWidth = 250;
export default function Root(props) {
  const { window } = props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ setIsClosing] = useState(false);
  const [openPub, setOpenPub] = useState(false);
  const container =
    window !== undefined ? () => window().document.body : undefined;
  return (
    <>
      {openPub && <Profile setOpenPub={setOpenPub} />}
      <Box sx={{ display: "flex" }}>
        <Box
          component="nav"
          sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
          aria-label="mailbox folders"
        >
          <Drawerr
            drawerWidth={drawerWidth}
            setIsClosing={setIsClosing}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
            container={container}
            setOpenPub={setOpenPub}
          />
        </Box>
        <Outlet />
      </Box>
    </>
  );
}
Root.propTypes = {
  /**
   * Injected by the documentation to work in an iframe.
   * Remove this when copying and pasting into your project.
   */
  window: PropTypes.func,
};
