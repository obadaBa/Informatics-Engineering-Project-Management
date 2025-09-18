import { Paper, Typography, useTheme } from "@mui/material";

export default function LayoutAuth({src , T1 , T2 , T3 , siz , mt , mt2 , mt3}){
    const theam = useTheme();
    return(
        <>
          <Paper
        component="section"
        sx={{
          width: "50%",
          height: "97%",
          mt: "13px",
          mr: "1.1%",
          bgcolor: theam.palette.neutral.main,
          borderRadius: "30px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src={src}
          alt=""
          style={{
            background: "transparent",
            height: siz,
            width: "100%",
          }}

        />

        <Typography
          variant="h2"
          sx={{
            textAlign: "center",
            fontFamily: "FF Hekaya Light",
            color: theam.palette.neutral.secondary,
            position:"fixed",
            mt: mt
            
          }}
        >
         {T1}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            textAlign: "center",
            fontFamily: "FF Hekaya Light",
            color: theam.palette.neutral.dark,
            mt: mt2,
            position:"fixed"
          }}
        >
        {T2}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            textAlign: "center",
            fontFamily: "FF Hekaya Light",
            color: theam.palette.neutral.dark,
            mt: mt3,
            position:"fixed"
          }}
        >
          {T3}
        </Typography>
      </Paper>
        </>
    )
}