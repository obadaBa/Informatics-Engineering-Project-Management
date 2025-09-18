import { Box, useTheme, Typography, Button } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useState } from "react";
import FormInput from "../components/common/FormInput";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { CREATEFAQS } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
export default function InsertQuestion({ setOpenPub }) {
  const theme = useTheme();
  // const nav = useNavigate();
  const [isClosing, setIsClosing] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const queryClient = useQueryClient();

  const { mutate: insertStudent, isLoading } = useMutation({
    mutationKey: ["createFAQs"],
    mutationFn: async ({ question, answer }) => {
      const formData = new FormData();
      if (question) {
        formData.append("question", question.trim());
      }
      if (answer) {
        formData.append("answer", answer.trim());
      }
      const res = await Axios.post(`${CREATEFAQS}`, formData);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body);
      await queryClient.invalidateQueries({
        queryKey: ["showFAQs"],
      });
      setTimeout(() => setOpenPub(false), 1000);
    },
    onError: (err) => {
      console.log(err);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }

    insertStudent({
      question: question,
      answer:answer,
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
          height: "42%",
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
              height: "85%",
              textAlign: "center",
              borderRadius: "18px",
              color: theme.palette.profile.title,
            }}
          >
            اضافة سؤال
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
              height: "70%",
              //   bgcolor: "yellow",
              display: "flex",
              justifyContent: "space-evenly",
            }}
          >
            <FormInput
              containerStyle={{ width: "40%", mt: "40px" }}
              label="السؤال "
              placeholder=" ادخل السؤال"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <FormInput
              containerStyle={{ width: "40%", mt: "40px" }}
              label="  الاجابة"
              placeholder="ادخل الاجابة "
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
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
            {isLoading ? "جارٍ  التعديل..." : "اضافة"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
