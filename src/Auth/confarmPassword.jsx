import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import photologin from "../Assets/Typewriter-bro (3).svg";
import photologin2 from "../Assets/Typewriter-bro (5).svg";
import { motion } from "framer-motion";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";

import LayoutAuth from "../components/authcomponents/layoutAuth";
import { useEffect, useRef, useState } from "react";
import Cookies from "universal-cookie";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { baseURL, RESENDOTP, VERIFYOTP } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useNavigate } from "react-router-dom";

export default function ConfarmPassword({ mode }) {
  const cookie = new Cookies();
  const email = cookie.get("email");
  const theme = useTheme();
  const MotionButton = motion(Button);
  const [otp, setOtp] = useState(Array(6).fill(""));
  const inputRefs = useRef([]);
  const nav = useNavigate();

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const veryfiyMutation = useMutation({
    mutationKey: ["verifyOtp"],
    mutationFn: async () => {
      const res = await axios.post(`${baseURL}/${VERIFYOTP}`, {
        email: email,
        otp_code: otp.join(""),
      });
      return res.data;
    },
  });

  const resendMutation = useMutation({
    mutationKey: ["resendOtp"],
    mutationFn: async () => {
      const res = await axios.post(`${baseURL}/${RESENDOTP}`, {
        email: email,
      });
      return res.data;
    },
  });

  const handleInputChange = (index, e) => {
    const rawValue = e.target.value;
    const value = rawValue.replace(/[^0-9]/g, "").slice(0, 1);

    setOtp((prevOtp) => {
      const newOtp = [...prevOtp];
      newOtp[index] = value;
      return newOtp;
    });

    if (value && index < inputRefs.current.length - 1) {
      setTimeout(() => {
        inputRefs.current[index + 1]?.focus();
      }, 0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (otp.some((digit) => digit === "")) {
      showErrorToast("يرجى إدخال كل أرقام الرمز");
      return;
    }

    veryfiyMutation.mutate(null, {
      onSuccess: (response) => {
        localStorage.setItem("otpVerified", "true");
        showSuccessToast(response?.body || "تم التأكيد بنجاح");
        setOtp(Array(6).fill(""));
        nav("/creatnewPassword");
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

  const handleResend = () => {
    resendMutation.mutate(null, {
      onSuccess: (response) => {
        showSuccessToast(response?.body || "تم إعادة إرسال الرمز");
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

  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Box
      component="main"
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
      }}
    >
      {!isSmallScreen && (
        <LayoutAuth
          src={mode === "light" ? photologin : photologin2}
          T1={"الخطوة الثانية"}
          T2={"الرجاء ادخال الرمز المكون من"}
          T3={" ستة أرقام الى بريدك الخاص"}
          siz={`${mode === "light" ? 68 : 48}%`}
          mt={`${27}%`}
          mt2={`${33}%`}
          mt3={`${38}%`}
        />
      )}

      <Box
        component="section"
        sx={{
          width: { md: "50%", xs: "100%" },
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box
          component="header"
          sx={{
            width: "95%",
            mt: "5%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Button
            onClick={() => nav("/login")}
            variant="text"
            sx={{
              color: theme.palette.neutral.dark,
              fontFamily: "FF Hekaya Light",
              fontSize: "23px",
            }}
            endIcon={<KeyboardBackspaceIcon sx={{ mr: "3px", mt: "7px" }} />}
          >
            عودة الى تسجيل الدخول
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            width: "80%",
            mt: "10%",
          }}
        >
          <Paper
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "35px",
              width: "35px",
              ml: "1.8%",
            }}
          >
            <MailOutlineOutlinedIcon sx={{ fontSize: "29px" }} />
          </Paper>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "FF Hekaya Light",
              color: theme.palette.neutral.secondary,
            }}
          >
            تأكيد البريد المدخل
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            height: "40%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mt: "5%",
          }}
        >
          <Typography
            variant="body1"
            sx={{
              width: "80%",
              mb: "13px",
              fontFamily: "FF Hekaya Light",
              fontSize: "20px",
            }}
          >
            ادخل الرمز
          </Typography>

          <Box
            sx={{
              width: "80%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {otp.map((_, index) => (
              <TextField
                key={index}
                value={otp[index]}
                onChange={(e) => handleInputChange(index, e)}
                inputRef={(el) => (inputRefs.current[index] = el)}
                inputProps={{
                  maxLength: 1,
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  style: { textAlign: "center", fontSize: "24px" },
                }}
                sx={{
                  width: "10%",
                  "& .MuiOutlinedInput-root": {
                    bgcolor: theme.palette.neutral.third,
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                  },
                }}
              />
            ))}
          </Box>

          <MotionButton
            type="submit"
            disabled={veryfiyMutation.isPending}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            sx={{
              mt: "6%",
              width: "80%",
              height: "50px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: theme.palette.neutral.secondary,
              color: theme.palette.neutral.light,
              fontSize: "22px",
              fontFamily: "FF Hekaya Light",
              borderRadius: "50px",
            }}
          >
            {veryfiyMutation.isPending ? "جاري التأكيد..." : "تأكيد الإدخال"}
          </MotionButton>

          <Box
            sx={{
              display: "flex",
              width: "80%",
              mt: "10px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="body1"
              sx={{
                color: theme.palette.neutral.greyy,
                fontFamily: "FF Hekaya Light",
                fontSize: "22px",
              }}
            >
              لم تستلم رمز بعد ؟
            </Typography>
            <Button
              onClick={handleResend}
              disabled={resendMutation.isPending}
              variant="text"
              sx={{
                color: theme.palette.neutral.secondary,
                fontFamily: "FF Hekaya Light",
                fontSize: "22px",
              }}
            >
              {resendMutation.isPending
                ? "جاري الإرسال..."
                : "إعادة ارسال الرمز"}
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: "14px",
            mt: "10%",
          }}
        >
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theme.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theme.palette.neutral.secondary,
              borderRadius: "30px",
            }}
          />
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theme.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
