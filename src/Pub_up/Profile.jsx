import { Box, useTheme, Typography, Button } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import Avatar from "@mui/material/Avatar";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import { useRef, useState } from "react";
import EventRepeatOutlinedIcon from "@mui/icons-material/EventRepeatOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FormInput from "../components/common/FormInput";
import { useMutation } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { LOGOUT } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useNavigate } from "react-router-dom";
import Cookies from "universal-cookie";

export default function Profile({ setOpenPub }) {
  const theme = useTheme();
  const nav = useNavigate();
  const cookie = new Cookies();
  const [avatar, setAvatar] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    birthDate: "",
    email: "",
    phone: "",
    residence: "",
  });
  const fileInputRef = useRef();
  const [isClosing, setIsClosing] = useState(false);

  const governorates = [
    { value: "damascus", label: "دمشق" },
    { value: "aleppo", label: "حلب" },
    { value: "homs", label: "حمص" },
    { value: "hama", label: "حماة" },
    { value: "latakia", label: "اللاذقية" },
    { value: "tartus", label: "طرطوس" },
    { value: "deir_ezzor", label: "دير الزور" },
    { value: "raqqa", label: "الرقة" },
    { value: "hasakah", label: "الحسكة" },
    { value: "idlib", label: "إدلب" },
    { value: "daraa", label: "درعا" },
    { value: "sweida", label: "السويداء" },
    { value: "quneitra", label: "القنيطرة" },
  ];

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAvatar(URL.createObjectURL(file));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // console.log(formData);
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
  return (
    <Box
      sx={{
        position: "fixed",
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "rgba(255, 255, 255, 0.153)",
        backdropFilter: "blur(2px)",
        top: "0",
        left: "0",
        zIndex: "1300",
        transition: "all 0.5s ease-in-out",
        opacity: 1,
        animation: isClosing
          ? "fadeOut 0.5s ease-in-out"
          : "fadeIn 0.5s ease-in-out",
        "@keyframes fadeIn": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "@keyframes fadeOut": {
          "0%": { opacity: 1 },
          "100%": { opacity: 0 },
        },
      }}
    >
      {/* جسم الصفحة  */}
      <Box
        sx={{
          width: "70%",
          height: "72%",
          bgcolor: theme.palette.profile.body,
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 2px 30px rgba(0, 0, 0, 0.1)",
          borderRadius: "48px",
          overflow: "auto",
          transition: "all 0.5s ease-in-out",
          transform: "scale(0)",
          animation: isClosing
            ? "popupScaleReverse 0.5s ease-in-out forwards"
            : "popupScale 0.5s ease-in-out forwards",
          "&::-webkit-scrollbar": {
            display: "none",
          },
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          "@keyframes popupScale": {
            "0%": {
              transform: "scale(0)",
              opacity: 0,
            },
            "100%": {
              transform: "scale(1)",
              opacity: 1,
            },
          },
          "@keyframes popupScaleReverse": {
            "0%": {
              transform: "scale(1)",
              opacity: 1,
            },
            "100%": {
              transform: "scale(0)",
              opacity: 0,
            },
          },
        }}
      >
        {/* عنوان الصفحة  */}
        <Box
          component="header"
          sx={{
            height: "20%",
            width: "100%",

            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <Typography
            variant="h2"
            sx={{
              bgcolor: theme.palette.profile.bgtitle,
              width: "30%",
              height: "70%",
              textAlign: "center",
              borderRadius: "18px",
              color: theme.palette.profile.title,
            }}
          >
            الملف الشخصي
          </Typography>

          <Box
            component="button"
            onClick={() => {
              setIsClosing(true);
              setTimeout(() => setOpenPub(false), 500);
            }}
            sx={{
              position: "absolute",
              left: "20px",
              display: "flex",
              alignItems: "center",
              "&:hover": { cursor: "pointer" },
              bgcolor: "transparent",
              border: "none",
              gap: "0px",
            }}
          >
            <Typography
              sx={{ fontSize: "40px", color: theme.palette.neutral.dark }}
            >
              رجوع
            </Typography>
            <ArrowBackIosIcon
              sx={{ fontSize: "70px", color: theme.palette.neutral.dark }}
            />
          </Box>
        </Box>
        <Box
          sx={{
            width: "100%",
            height: "7px",
            bgcolor: theme.palette.profile.hederline,
          }}
        ></Box>

        {/* محتوى الصفحة  */}
        <Box
          component="main"
          sx={{ display: "flex", width: "100%", height: "80%" }}
        >
          {/* القسم الاول  */}
          <Box
            component="section"
            sx={{
              width: "35%",
              height: "100%",

              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "45%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <Avatar
                src={avatar}
                sx={{
                  width: 190,
                  height: 190,

                  boxShadow: 3,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  bottom: 15,
                  right: "calc(50% - 70px)",
                  bgcolor: "white",
                  borderRadius: "50%",
                  p: 1,
                  boxShadow: 2,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onClick={() => fileInputRef.current.click()}
              >
                <CameraAltIcon sx={{ color: theme.palette.profile.text }} />
              </Box>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleAvatarChange}
              />
            </Box>
            {/* حاوية المعلومات  */}
            <Box
              sx={{
                width: "93%",
                height: "39%",
                bgcolor: theme.palette.profile.hederline,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                borderRadius: "10px",
                mr: "20px",
              }}
            >
              <Box
                sx={{ display: "flex", width: "100%", mt: "20px", mr: "29px" }}
              >
                <EventRepeatOutlinedIcon
                  fontSize="large"
                  sx={{ color: theme.palette.profile.text, mt: "1px" }}
                />
                <Typography
                  sx={{
                    fontSize: "25px",
                    color: theme.palette.profile.text,
                    mr: "10px",
                    textAlign: "center",
                  }}
                >
                  تاريخ التسجيل :
                </Typography>
                <Typography
                  sx={{
                    fontSize: "25px",
                    color: theme.palette.profile.text,
                    mr: "10px",
                    textAlign: "center",
                  }}
                >
                  12/1/2025
                </Typography>
              </Box>

              <Box
                sx={{ display: "flex", width: "100%", mt: "20px", mr: "29px" }}
              >
                <ViewInArOutlinedIcon
                  fontSize="large"
                  sx={{ color: theme.palette.profile.text, mt: "1px" }}
                />
                <Typography
                  sx={{
                    fontSize: "25px",
                    color: theme.palette.profile.text,
                    mr: "10px",
                    textAlign: "center",
                  }}
                >
                  رئيس قسم هندسة البرمجيات
                </Typography>
              </Box>
              <Box
                sx={{ display: "flex", width: "100%", mt: "20px", mr: "29px" }}
              >
                <VerifiedUserIcon
                  fontSize="large"
                  sx={{ color: theme.palette.home.green, mt: "1px" }}
                />
                <Typography
                  sx={{
                    fontSize: "25px",
                    color: theme.palette.home.green,
                    mr: "10px",
                    textAlign: "center",
                  }}
                >
                  مؤكد
                </Typography>
              </Box>
            </Box>
            {/* تسجيل الخروج */}
            <Button
            onClick={handleLogout}
              variant="contained"
              sx={{
                mt: "10px",
                width: "39%",
                pt: "2px",
                pb: "2px",
                fontSize: "20px",
                bgcolor: theme.palette.home.red,
              }}
            >
              تسجيل الخروج
            </Button>
          </Box>
          <Box
            sx={{
              width: "2px",
              height: "90%",
              bgcolor: theme.palette.profile.line,
              mt: "20px",
              mr: "20px",
            }}
          ></Box>
          {/* القسم الثاني  */}
          <Box
            component="section"
            sx={{
              width: "70%",
              height: "100%",
              //  bgcolor: "yellow",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                width: "100%",
                height: "25%",
                display: "flex",
                justifyContent: "space-evenly",
              }}
            >
              <FormInput
                label=" الاسم"
                type="text"
                id="name"
                placeholder="ادخل الاسم الخاص بك..."
                value={formData.name}
                onChange={handleChange}
                containerStyle={{
                  mt: "0px",
                  width: "45%",
                }}
                autoComplete="new-text"
              />

              <FormInput
                label=" تاريخ الميلاد"
                type="date"
                id="birthDate"
                placeholder="ادخل تاريخ الميلاد الخاص بك..."
                value={formData.birthDate}
                onChange={handleChange}
                containerStyle={{
                  mt: "0px",
                  width: "45%",
                }}
                autoComplete="new-date"
              />
            </Box>

            <Box
              sx={{
                width: "100%",
                height: "25%",
                display: "flex",
                justifyContent: "space-evenly",
              }}
            >
              <FormInput
                label=" البريد الالكتروني"
                type="email"
                id="email"
                placeholder="ادخل البريد الالكتروني الخاص بك..."
                value={formData.email}
                onChange={handleChange}
                containerStyle={{
                  mt: "0px",
                  width: "45%",
                }}
                autoComplete="new-email"
              />

              <FormInput
                label=" رقم الجوال"
                type="text"
                placeholder="ادخل رقم الجوال الخاص بك..."
                value={formData.phone}
                onChange={handleChange}
                id="phone"
                containerStyle={{
                  mt: "0px",
                  width: "45%",
                }}
              />
            </Box>

            <Box sx={{ width: "100%", height: "25%", display: "flex" }}>
              <FormInput
                label="  مكان الاقامة "
                type="select"
                id="residence"
                placeholder="اختر محافظتك"
                value={formData.residence}
                onChange={handleChange}
                options={governorates}
                containerStyle={{
                  mt: "0px",
                  width: "45%",
                  mr: "20px",
                }}
              />
            </Box>
            <Box
              sx={{
                width: "90%",
                height: "20%",
                display: "flex",
                mt: "10px",
                justifyContent: "end",
              }}
            >
              <Button
                variant="contained"
                sx={{
                  bgcolor: theme.palette.profile.title,
                  width: "140px",
                  height: "40px",
                  fontSize: "20px",
                  borderRadius: "6px",
                }}
              >
                حفظ
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
