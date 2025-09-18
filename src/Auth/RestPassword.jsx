import {
  Box,
  Button,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import photologin from "../Assets/Typewriter-bro (1).svg";
import photologin2 from "../Assets/Typewriter-bro (6).svg";
import { motion } from "framer-motion";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import LayoutAuth from "../components/authcomponents/layoutAuth";
import FormInput from "../components/common/FormInput";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { baseURL, SENDOTP } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import Loding from "../lodaing/Loding";
import Cookies from "universal-cookie";

export default function ResetPassword({ mode }) {
  const nav = useNavigate();
  const cookie = new Cookies();
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const theam = useTheme();
  const MotionButton = motion.create(Button);
  const isSmallScreen = useMediaQuery(theam.breakpoints.down("md"));
  const sendMutayion = useMutation({
    mutationKey: ["sendOtp"],
    mutationFn: async (formdata) => {
      const res = await axios.post(`${baseURL}/${SENDOTP}`,formdata);
      return res.data;
    },
  });
  console.log(email)
  const handleChange = (e) => {
    setEmail(e.target.value);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMutayion.mutate({email}, {
      onSuccess: () => {
        showSuccessToast("تم ارسال الرمز الى الايميل الخاص بك ");
        cookie.set("email" , email);
        nav("/confarmPassword");
      },
      onError: (error) => {
        console.log(error);
        showErrorToast(error.response.data.title +" : "+ error.response?.data?.body);
      },
    });
  };
  return (
    <>
    {sendMutayion.isPending && <Loding/>}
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
          T1={"الخطوة الأولى"}
          T2={"يرجى ادخال عنوان بريدك"}
          T3={"لالكتروني لتتلقى رمز التحقق عليه"}
          siz={`${54}%`}
          mt={`${32}%`}
          mt2={`${39}%`}
          mt3={`${44}%`}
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
            bgcolor: "transparent",
            mt: "5%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Button
            onClick={() => navigate("/login")}
            variant="text"
            sx={{
              color: theam.palette.neutral.dark,

              fontSize: { xs: "23px", sm: "23px", md: "23px" },
            }}
            endIcon={<KeyboardBackspaceIcon sx={{ mr: "3px", mt: "7px" }} />}
          >
            عودة الى تسجيل الدخول
          </Button>
        </Box>

        <Box
          component="main"
          sx={{
            display: "flex",
            alignItems: "center",
            width: "80%",
            height: "10%",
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
            <FingerprintIcon sx={{ fontSize: "35px" }} />
          </Paper>
          <Typography
            variant="h4"
            color="initial"
            sx={{
              color: theam.palette.neutral.secondary,
            }}
          >
            أعادة تعيين كلمة المرور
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
            label="البريد الألكتروني"
           labelColor={theam.palette.neutral.dark}
            type="email"
            id="email"
            placeholder="ادخل البريد الخاص بك..."
            value={email}
            onChange={handleChange}
            containerStyle={{
              width: "80%",
            }}
            autoComplete="new-email"
            /* error={sendMutayion.error?.response?.data?.body} */
          />

          <MotionButton
            type="submit"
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

              borderRadius: "50px",
            }}
          >
            تأكيد الأدخال
          </MotionButton>
        </Box>

        <Box
          component="section"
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
            component="div"
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
          <Box
            component="div"
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.third,
              borderRadius: "30px",
            }}
          />
          <Box
            component="div"
            sx={{
              width: "13%",
              height: "6px",
              bgcolor: theam.palette.neutral.secondary,
              borderRadius: "30px",
            }}
          />
        </Box>
      </Box>
    </Box>
    </>
  );
}
