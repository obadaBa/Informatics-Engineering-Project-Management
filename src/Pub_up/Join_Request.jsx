import { Box, useTheme, Typography, Button, Skeleton } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useState } from "react";
import FormInput from "../components/common/FormInput";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { REQUESTS } from "../Api/api";
import { showSuccessToast, showErrorToast } from "../Util/toastService";
export default function JoinRequest({ setOpenPub }) {
  const theme = useTheme();
  const [isClosing, setIsClosing] = useState(false);
  const queryClient = useQueryClient();
  const [approvingId, setApprovingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const {
    data: requests = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["requests"],
    queryFn: async () => {
      const res = await Axios.get(REQUESTS);
      return res.data;
    },
    select: (res) => {
      const list = Array.isArray(res?.requests) ? res.requests : [];
      return list.map((r) => ({
        id: r.id,
        group_id: r.group_id,
        group_name: r.group_name ?? "-",
        user_id: r.user_id,
        status: r.status ?? "-",
        description: r.description ?? "",
        user_name: r.user?.name ?? "-",
        student_speciality: r.user?.student_speciality ?? "-",
        profile_image: r.user?.profile_image ?? null,
      }));
    },
  });

  const { mutate: approveRequest } = useMutation({
    mutationKey: ["approve-request"],
    mutationFn: async (id) => {
      const res = await Axios.post(`${REQUESTS}/${id}/approve`);
      return res.data;
    },
    onMutate: (id) => {
      setApprovingId(id);
    },
    onSuccess: async (data) => {
      showSuccessToast(data?.body ?? "تم قبول الطلب بنجاح");
      setApprovingId(null);
     
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (err) => {
      setApprovingId(null);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ أثناء قبول الطلب");
    },
  });

  const { mutate: rejectRequest } = useMutation({
    mutationKey: ["reject-request"],
    mutationFn: async (id) => {
      // إذا لازم تكون PUT بدل POST بدّل السطر التالي:
      const res = await Axios.post(`${REQUESTS}/${id}/reject`);
      return res.data;
    },
    onMutate: (id) => {
      setRejectingId(id);
    },
    onSuccess: async (data) => {
      showSuccessToast(data?.body ?? "تم رفض الطلب بنجاح");
      setRejectingId(null);
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (err) => {
      setRejectingId(null);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ أثناء رفض الطلب");
    },
  });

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
        top: 0,
        left: 0,
        zIndex: 1300,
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
      {/* جسم الصفحة */}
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
          "&::-webkit-scrollbar": { display: "none" },
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          "@keyframes popupScale": {
            "0%": { transform: "scale(0)", opacity: 0 },
            "100%": { transform: "scale(1)", opacity: 1 },
          },
          "@keyframes popupScaleReverse": {
            "0%": { transform: "scale(1)", opacity: 1 },
            "100%": { transform: "scale(0)", opacity: 0 },
          },
        }}
      >
        {/* عنوان الصفحة */}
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
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            طلبات انضمام عضو سادس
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
        />

        {/* محتوى الصفحة */}
        <Box
          sx={{
            height: "80%",
            width: "100%",
            overflow: "auto",
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            display: "flex",
            flexDirection: "column",
            p: 2,
            gap: 2,
          }}
        >
          {isLoading && (
            <>
              {Array.from({ length: 2 }).map((_, i) => (
                <Box key={i} sx={{ p: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 1,
                    }}
                  >
                    <Skeleton variant="circular" width={60} height={60} />
                    <Skeleton variant="rounded" width="40%" height={56} />
                    <Skeleton variant="rounded" width="40%" height={56} />
                  </Box>
                  <Skeleton variant="rounded" width="80%" height={56} />
                </Box>
              ))}
            </>
          )}

          {isError && (
            <Typography sx={{ textAlign: "center", mt: 3 }} color="error">
              حدث خطأ أثناء جلب الطلبات.
            </Typography>
          )}

          {!isLoading && !isError && requests.length === 0 && (
            <Typography
              sx={{ textAlign: "center", mt: 3 }}
              color="text.secondary"
            >
              لا توجد طلبات حالياً.
            </Typography>
          )}

          {/* قائمة الطلبات */}
          {!isLoading &&
            !isError &&
            requests.map((req, idx) => (
              <Box
                key={req.id}
                component="section"
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  width: "100%",
                  height: "55%",
                  //    bgcolor:"gold"
                }}
                flexShrink={0}
              >
                {/* السطر الأول */}
                <Box
                  sx={{
                    display: "flex",
                    width: "100%",
                    gap: "15px",

                    //      bgcolor:"red",
                    height: "50%",
                  }}
                >
                  {/* الرقم */}
                  <Box
                    sx={{
                      height: "60px",
                      width: "60px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: theme.palette.Join_Request.bgnumber,
                      color: theme.palette.Join_Request.textnumber,
                      mr: "20px",
                      alignSelf: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Typography variant="h4">{idx + 1}</Typography>
                  </Box>

                  {/* اسم الطالب (عرض فقط) */}
                  <FormInput
                    label="اسم الطالب"
                    value={req.user_name}
                    containerStyle={{ width: "40%" }}
                    disabled
                    labelColor={theme.palette.neutral.dark}
                  />

                  {/* اسم المجموعة (عرض فقط) */}
                  <FormInput
                    label="اسم الغروب"
                    value={req.group_name}
                    containerStyle={{ width: "40%" }}
                    disabled
                    labelColor={theme.palette.neutral.dark}
                  />
                </Box>

                {/* السطر الثاني */}
                <Box
                  sx={{
                    display: "flex",
                    width: "100%",
                    alignItems: "stretch",
                    height: "50%",
                  }}
                >
                  {/* وصف الطلب (عرض فقط) */}
                  <FormInput
                    containerStyle={{ width: "80%", mr: "20px" }}
                    label="وصف الطلب"
                    value={req.description}
                    disabled
                    multiline
                    labelColor={theme.palette.neutral.dark}
                  />

                  {/* أزرار  */}
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      width: "10%",
                      justifyContent: "space-evenly",
                      mr: "20px",
                      minWidth: 120,
                      gap: 1,
                      mt: "9px",
                    }}
                  >
                    <Button
                      onClick={() => rejectRequest(req.id)}
                      disabled={rejectingId === req.id}
                      sx={{
                        bgcolor: theme.palette.Join_Request.red,
                        color: theme.palette.Join_Request.textnumber,
                        fontSize: "20px",
                        opacity: rejectingId === req.id ? 0.7 : 1,
                      }}
                    >
                      {rejectingId === req.id ? "جاري الرفض..." : "رفض"}
                    </Button>

                    <Button
                      onClick={() => approveRequest(req.id)}
                      disabled={approvingId === req.id}
                      sx={{
                        bgcolor: theme.palette.Join_Request.blue,
                        color: theme.palette.Join_Request.textnumber,
                        fontSize: "20px",
                        opacity: approvingId === req.id ? 0.7 : 1,
                      }}
                    >
                      {approvingId === req.id ? "جاري القبول..." : "قبول"}
                    </Button>
                  </Box>
                </Box>

                {/* فاصل بسيط */}
                <Box
                  sx={{
                    width: "80%",
                    height: "5px",
                    bgcolor: theme.palette.profile.hederline,

                    mx: "auto",
                    mt: 2,
                  }}
                />
              </Box>
            ))}
        </Box>
      </Box>
    </Box>
  );
}
