import {
  Box,
  InputAdornment,
  Paper,
  Typography,
  Button,
  useTheme,
  useMediaQuery,
  IconButton,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import photologin from "../Assets/photo.svg";
import photologin2 from "../Assets/photo (2).svg";
import { motion } from "framer-motion";
import { useState } from "react";
import FormInput from "../components/common/FormInput";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { baseURL, LOGIN } from "../Api/api";
import Cookies from "universal-cookie";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useNavigate } from "react-router-dom";
import Loding from "../lodaing/Loding";

export default function Login({ mode }) {
  const nav = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [localErrors, setLocalErrors] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const cookie = new Cookies();
  const loginMutation = useMutation({
    mutationKey: ["login"],
    mutationFn: async (fromdata) => {
      const rec = await axios.post(`${baseURL}/${LOGIN}`, fromdata);
      return rec.data;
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
    let errors = {};
    if (!formData.email) errors.email = "البريد مطلوب";
    if (!formData.password) errors.password = "كلمة المرور مطلوبة";

    setLocalErrors(errors);

    if (Object.keys(errors).length > 0) return;

    loginMutation.mutate(formData, {
      onSuccess: (response) => {
        setLocalErrors({});
        showSuccessToast("تم تسجيل الدخول بنجاح");
        cookie.set("token", response?.token);
        cookie.set("name",response?.name)
        nav("/");
        window.location.reload();
        //  window.location.pathname = "/"
      },
      onError: (error) => {
        console.log(error);
        showErrorToast(
          error.response.data.title + " : " + error.response?.data?.body
        );
      },
    });
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const theam = useTheme();
  const isSmallScreen = useMediaQuery(theam.breakpoints.down("md"));

  return (
    <>
      {loginMutation.isPending && <Loding />}
      <Box
        component="main"
        sx={{
          width: "100vw",
          height: "100vh",
          display: "flex",
        }}
      >
        {!isSmallScreen && (
          <Paper
            component="section"
            sx={{
              width: "50%",
              height: "97%",
              mt: "13px",
              bgcolor: theam.palette.neutral.main,
              borderTopLeftRadius: "30px",
              borderBottomLeftRadius: "30px",
              display: "block",
            }}
          >
            <motion.img
              src={mode === "light" ? photologin : photologin2}
              alt="login_img"
              style={{
                background: "transparent",
                height: "70%",
                width: "100%",
              }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                repeatType: "loop",
                ease: "easeInOut",
              }}
            />
            <Typography
              variant="h2"
              sx={{
                textAlign: "center",
                fontFamily: "FF Hekaya Light",
                color: theam.palette.neutral.secondary,
              }}
            >
              داش بورد (:
            </Typography>
            <Typography
              variant="h4"
              sx={{
                textAlign: "center",
                fontFamily: "FF Hekaya Light",
                color: theam.palette.neutral.dark,
              }}
            >
              شاهد وتحكم في كل احتياجات
            </Typography>
            <Typography
              variant="h4"
              sx={{
                textAlign: "center",
                fontFamily: "FF Hekaya Light",
                color: theam.palette.neutral.dark,
              }}
            >
              تطبيقك من مكان واحد
            </Typography>
          </Paper>
        )}

        <Box
          component="form"
          autoComplete="off"
          onSubmit={handleSubmit}
          sx={{
            width: { md: "50%", xs: "100%" },
            height: "80%",
            mt: "90px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <Box
            component="div"
            sx={{
              width: "80%",
              height: "50px",
              borderRadius: "30px",
              bgcolor: theam.palette.neutral.secondary,
              p: "1px",
              mt: "70px",
            }}
          >
            <Typography
              variant="h4"
              color="#FFFFFF"
              sx={{ mt: "1px", mr: "19px", fontFamily: "FF Hekaya Light" }}
            >
              مرحبا بك مجددا !
            </Typography>
          </Box>

          <FormInput
            label="البريد الألكتروني"
            labelColor={theam.palette.neutral.dark}
            type="email"
            id="email"
            placeholder="ادخل البريد الخاص بك..."
            value={formData.email}
            onChange={handleChange}
            containerStyle={{
              mt: "50px",
              width: "80%",
            }}
            autoComplete="new-email"
            error={localErrors.email}
          />

          <FormInput
            label="كلمة المرور"
            type={showPassword ? "text" : "password"}
            labelColor={theam.palette.neutral.dark}
            id="password"
            placeholder="ادخل كلمة المرور الخاصة بك..."
            value={formData.password}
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
            error={localErrors.password}
          />

          <Button
            variant="text"
            sx={{
              mt: "39px",
              mr: "60%",
              bgcolor: "29B6F6",
              color: "29B6F6",
              fontFamily: "FF Hekaya Light",
              fontSize: "18px",
            }}
            onClick={() => {
              window.location.pathname = "/restpassword";
            }}
          >
            نسيت كلمة المرور
          </Button>

          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              mt: "40px",
            }}
          >
            <motion.div
              initial="rest"
              whileHover="hover"
              animate="rest"
              variants={{
                rest: { "--clipX": "100%" },
                hover: { "--clipX": "0%" },
              }}
              style={{
                display: "inline-block",
                position: "relative",
                overflow: "hidden",
                borderRadius: "50px",
                width: "190px",
                height: "40px",
                direction: "rtl",
              }}
            >
              <motion.div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  height: "100%",
                  width: "100%",
                  backgroundColor: "#29B6F6",
                  clipPath: "inset(0 0 0 var(--clipX))",
                  transition: "clip-path 0.5s ease-in-out",
                  zIndex: 0,
                }}
              />
              <Button
                type="submit"
                /*  onClick={() => {
                console.log("Form data:", formData);
              }} */
                fullWidth
                variant="contained"
                sx={{
                  zIndex: 1,
                  position: "relative",
                  bgcolor: theam.palette.neutral.main,
                  color: theam.palette.neutral.secondary,
                  height: "100%",
                  borderRadius: "50px",
                  fontFamily: "FF Hekaya Light",
                  fontSize: "22px",
                  boxShadow: "none",
                  transition: "color 0.5s ease-in-out",
                  "&:hover": {
                    bgcolor: "transparent",
                    color: "white",
                  },
                }}
              >
                تأكيد الإدخال
              </Button>
            </motion.div>
          </Box>
        </Box>
      </Box>
    </>
  );
}
