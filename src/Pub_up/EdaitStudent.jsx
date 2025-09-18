import {
  Box,
  useTheme,
  Typography,
  Button,
  MenuItem,
  Select,
  FormControl,
} from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useState } from "react";
import FormInput from "../components/common/FormInput";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { EDITSTUDENTINFO } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
export default function EdaitStudent({ studentId, setOpenPubEdaitStudent }) {
  const theme = useTheme();
  // const nav = useNavigate();
  const [isClosing, setIsClosing] = useState(false);
  const [university_number, setUniversity_number] = useState("");
  const [name, setName] = useState("");
  const [student_status, setStudent_status] = useState("");

  const queryClient = useQueryClient();

  const { mutate: addMutation, isLoading } = useMutation({
    mutationKey: ["editStudentInfo"],
    mutationFn: async ({ university_number, name, student_status }) => {
      const formData = new FormData();
      if (university_number) {
        formData.append("university_number", university_number.trim());
      }
      if (name) {
        formData.append("name", name.trim());
      }

      if (student_status) {
        formData.append("student_status", student_status);
      }

      const res = await Axios.post(`${EDITSTUDENTINFO}/${studentId}`, formData);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body);

      await queryClient.invalidateQueries({
        queryKey: ["students"],
      });

      setTimeout(() => setOpenPubEdaitStudent(false), 1000);
    },
    onError: (err) => {
      console.log(err);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  function handleSubmit(e) {
    e.preventDefault();

    addMutation({
      university_number,
      name,
      student_status,
    });
  }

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
          width: "50%",
          height: "52%",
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
            variant="h3"
            sx={{
              bgcolor: theme.palette.profile.bgtitle,
              width: "40%",
              height: "65%",
              textAlign: "center",
              borderRadius: "18px",
              color: theme.palette.profile.title,
            }}
          >
            تعديل  
          </Typography>

          <Box
            component="button"
            onClick={() => {
              setIsClosing(true);
              setTimeout(() => setOpenPubEdaitStudent(false), 500);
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
              sx={{ fontSize: "35px", color: theme.palette.neutral.dark }}
            >
              رجوع
            </Typography>
            <ArrowBackIosIcon
              sx={{ fontSize: "50px", color: theme.palette.neutral.dark }}
            />
          </Box>
        </Box>
        <Box
          sx={{
            width: "100%",
            height: "7px",
            bgcolor: theme.palette.profile.hederline,
          }}
        />

        {/* محتوى الصفحة  */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            height: "80%",
            width: "100%",
            //     bgcolor: "red",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              width: "100%",
              height: "30%",
              //  bgcolor: "yellow",
              display: "flex",
              justifyContent: "space-evenly",
            }}
          >
            <FormInput
              containerStyle={{ width: "40%" }}
              label=" الرقم الجامعي"
              placeholder="ادخل  الرقم الجامعي "
              value={university_number}
              onChange={(e) => setUniversity_number(e.target.value)}
            />
            <FormInput
              containerStyle={{ width: "40%" }}
              label=" الاسم"
              placeholder="ادخل الاسم"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Box>
          <Box
            sx={{
              width: "100%",
              height: "40%",
              //     bgcolor: "blue",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              border: "none",
            }}
          >
            <FormControl
              sx={{
                width: "57%",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px", // ريديوس 10
                },
                "& fieldset": {
                  border: "none",
                },
              }}
            >
              <Select
                id="studentSort"
                value={student_status}
                onChange={(e) => setStudent_status(e.target.value)}
                displayEmpty
                sx={{
                  height: "55px",
                  bgcolor: theme.palette.usermangment.select,
                  borderRadius: "25px",
                }}
              >
                <MenuItem value="" disabled>
                  الوضع الدراسي
                </MenuItem>
                <MenuItem value="fourth_year ">fourth_year</MenuItem>
                <MenuItem value="re_project ">re_project</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Button
            variant="contained"
            type="submit"
            disabled={isLoading}
            sx={{
              width: "40%",
              alignSelf: "center",
              bgcolor: theme.palette.usermangment.add,
              fontSize: "20px",
            }}
          >
            {isLoading ? "جارٍ التعديل..." : "تعديل"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
