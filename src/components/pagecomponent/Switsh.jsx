import React, { useState, useEffect } from "react";
import { FormControlLabel, styled, Switch, useTheme } from "@mui/material";

export default function Swtshh({ setMyMode }) {
  const theme = useTheme();

  const [checked, setChecked] = useState(theme.palette.mode === "dark");

  useEffect(() => {
    setChecked(theme.palette.mode === "dark");
  }, [theme.palette.mode]);

  const MaterialUISwitch = styled(Switch)(({ theme }) => ({
    width: 78,
    height: 34,
    padding: 7,
    "& .MuiSwitch-switchBase": {
      margin: 1,
      padding: 0,
      transform: "translateX(6px)",
      transition: "transform 0.4s cubic-bezier(0.4,0,0.2,1)",
      "&.Mui-checked": {
        color: "#fff",
        transform: "translateX(44px)",
        transition: "transform 0.4s cubic-bezier(0.4,0,0.2,1)",
        "& .MuiSwitch-thumb:before": {
          backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
            "#fff"
          )}" d="M4.2 2.5l-.7 1.8-1.8.7 1.8.7.7 1.8.6-1.8L6.7 5l-1.9-.7-.6-1.8zm15 8.3a6.7 6.7 0 11-6.6-6.6 5.8 5.8 0 006.6 6.6z"/></svg>')`,
        },
        "& + .MuiSwitch-track": {
          opacity: 1,
          backgroundColor: "#ededed",
          transition: "background-color 0.4s cubic-bezier(0.4,0,0.2,1)",
          ...theme.applyStyles("dark", {
            backgroundColor: "#8796A5",
          }),
        },
      },
    },
    "& .MuiSwitch-thumb": {
      backgroundColor: "#fff",
      width: 28,
      height: 28,
      boxShadow: "0 2px 4px 0 rgba(0,0,0,0.2)",
      position: "relative",
      transition:
        "background-color 0.4s cubic-bezier(0.4,0,0.2,1), transform 0.4s cubic-bezier(0.4,0,0.2,1)",
      "&::before": {
        content: "''",
        position: "absolute",
        width: "20px",
        height: "20px",
        left: "4px",
        top: "4px",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="5" fill="%23FFD700"/><g stroke="%23FFD700" stroke-width="1.5"><line x1="10" y1="2" x2="10" y2="5"/><line x1="10" y1="15" x2="10" y2="18"/><line x1="2" y1="10" x2="5" y2="10"/><line x1="15" y1="10" x2="18" y2="10"/><line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/><line x1="13.66" y1="13.66" x2="15.78" y2="15.78"/><line x1="4.22" y1="15.78" x2="6.34" y2="13.66"/><line x1="13.66" y1="6.34" x2="15.78" y2="4.22"/></g></svg>')`,
      },
      ...theme.applyStyles("dark", {
        backgroundColor: "#003892",
      }),
    },
    "& .MuiSwitch-track": {
      opacity: 1,
      backgroundColor: "#ededed",
      borderRadius: 20 / 2,
      transition: "background-color 0.4s cubic-bezier(0.4,0,0.2,1)",
      ...theme.applyStyles("dark", {
        backgroundColor: "#8796A5",
      }),
    },
  }));

  return (
    <FormControlLabel
      control={
        <MaterialUISwitch
          sx={{ m: 1 }}
          checked={checked}
          onChange={() => {
            const newMode = checked ? "light" : "dark";
            localStorage.setItem("currentMode", newMode);
            setMyMode(newMode);
            setChecked(!checked);
          }}
        />
      }
    />
  );
}
