import { Box, Typography, useTheme } from "@mui/material";

export default function DigitBoxes({ number }) {
  const digits = number.toString().padStart(2, "0").split("");
        const theme = useTheme()
  return (
    <Box display="flex" gap={1}>
      {digits.map((digit, index) => (
        <Box
          key={index}
          sx={{
            width: "35px",
            height: "45px",
            bgcolor: theme.palette.GroupDetails.number,
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mt:"5px"
          }}
        >
          <Typography
            sx={{ color: theme.palette.GroupDetails.Paragraph_text, fontSize: "24px", fontWeight: "bold" }}
          >
            {digit}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
