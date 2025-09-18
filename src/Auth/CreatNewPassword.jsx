import {
  Box,
  Button,
  InputAdornment,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
  IconButton,
} from "@mui/material";
import photologin from "../Assets/Typewriter-bro (4).svg";
import photologin2 from "../Assets/Typewriter-bro (7).svg";
import { motion } from "framer-motion";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useEffect, useState } from "react";
import LayoutAuth from "../components/authcomponents/layoutAuth";
import FormInput from "../components/common/FormInput";
import { useNavigate } from "react-router-dom";
import Cookies from "universal-cookie";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { baseURL, RESETPASSWORD } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";

export default function CreatNewPassword({ mode }) {
  const nav = useNavigate();
  const cookie = new Cookies();
  const email = cookie.get("email");
  const [formData, setFormData] = useState({
    email: email,
    password: "",
    password_confirmation: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const theam = useTheme();
  const MotionButton = motion(Button);
  const isSmallScreen = useMediaQuery(theam.breakpoints.down("md"));

  useEffect(() => {
    const verified = localStorage.getItem("otpVerified");
    if (!verified) {
      showErrorToast("يرجى إدخال رمز التحقق أولاً");
      nav("/confarmPassword");
    }
  }, [nav]);

  const creatMutation = useMutation({
    mutationKey: ["resetPassword"],
    mutationFn: async () => {
      const res = await axios.post(`${baseURL}/${RESETPASSWORD}`, formData);
      return res.data;
    },
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.password || !formData.password_confirmation) {
      showErrorToast("يرجى تعبئة جميع الحقول");
      return;
    }
    if (formData.password !== formData.password_confirmation) {
      showErrorToast("كلمتا المرور غير متطابقتين");
      return;
    }

    creatMutation.mutate(null, {
      onSuccess: (response) => {
        showSuccessToast(response?.body || "تم التأكيد بنجاح");
        localStorage.removeItem("otpVerified");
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

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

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
          T1={"الخطوة الأخيرة"}
          T2={"يجب أن تكون كلمة المرور"}
          T3={" الجديدة مختلفة عن السابقة"}
          siz={`${mode === "light" ? 68 : 58}%`}
          mt={`${29}%`}
          mt2={`${35}%`}
          mt3={`${40}%`}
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
            height: "4%",
            mt: "5%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Button
            onClick={() => nav("/login")}
            variant="text"
            sx={{
              color: theam.palette.neutral.dark,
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
            height: "5%",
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
            <KeyOutlinedIcon sx={{ fontSize: "25px" }} />
          </Paper>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "FF Hekaya Light",
              color: theam.palette.neutral.secondary,
            }}
          >
            انشاء كلمة مرور جديدة
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          autoComplete="off"
          sx={{
            height: "40%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mt: "5%",
          }}
        >
          <FormInput
            label="كلمة المرور"
             labelColor={theam.palette.neutral.dark}
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="ادخل كلمة المرور الخاصة بك..."
            value={formData.password}
            onChange={handleChange}
            containerStyle={{
              width: "80%",
            }}
            autoComplete="new-password"
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? "hide password" : "show password"}
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
          />

          <FormInput
            label="تأكيد كلمة المرور"
             labelColor={theam.palette.neutral.dark}
            type={showPassword ? "text" : "password"}
            id="password_confirmation"
            placeholder="ادخل كلمة المرور الخاصة بك..."
            value={formData.password_confirmation}
            onChange={handleChange}
            containerStyle={{
              mt: "90px",
              width: "80%",
            }}
            autoComplete="new-password"
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? "hide password" : "show password"}
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
          />

          <MotionButton
            type="submit"
            disabled={creatMutation.isPending}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            sx={{
              mt: "15%",
              width: "80%",
              height: "50px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: theam.palette.neutral.secondary,
              color: theam.palette.neutral.light,
              fontSize: "22px",
              fontFamily: "FF Hekaya Light",
              borderRadius: "50px",
            }}
          >
            {creatMutation.isPending ? "جاري الإرسال..." : "تأكيد الإدخال"}
          </MotionButton>
        </Box>

        <Box
          sx={{
            width: "100%",
            height: "10%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
            mt: "10%",
          }}
        >
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.secondary,
              borderRadius: "30px",
            }}
          />
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
          <Box
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
