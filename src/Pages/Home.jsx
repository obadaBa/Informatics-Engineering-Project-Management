import { Box, Button, Skeleton, Typography, useTheme } from "@mui/material";
import Swtshh from "../components/pagecomponent/Switsh";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { useMemo, useState } from "react";
import expand from "../Assets/expand-2.svg";
import group from "../Assets/group-1-svgrepo-com.svg";
import ststus from "../Assets/status-svgrepo-com.svg";
import idea from "../Assets/idea-svgrepo-com.svg";
import form_element from "../Assets/form-elements-svgrepo-com.svg";
import form_element2 from "../Assets/form-dropdown-svgrepo-com.svg";
import meeting from "../Assets/meeting-interview-svgrepo-com.svg";
import { useMutation, useQuery } from "@tanstack/react-query";
import qqq from "../Assets/profile.png";
import GenerateFinalInterviewFile from "../Pub_up/Generate_Final_Interview_File";
import { Axios } from "../Api/axios";
import { CURDSTATS, SHOWDOCTORS, SHOWFORMDATES } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
export default function Home({ setMyMode }) {
  const theme = useTheme();
  const [selectedYear, setSelectedYear] = useState(() =>
    String(new Date().getFullYear())
  );

  const [openInterview, setOpenInterview] = useState(false);

  // استخدام useQuery لجلب البيانات
  const { data: statsData = {}, isLoading: isStatsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const response = await Axios.get(`${CURDSTATS}`);
      // await new Promise((resolve) => setTimeout(resolve, 500)); // ← تأخير وهمي
      return response.data;
    },
  });

  const years = useMemo(() => {
    return Object.keys(statsData)
      .filter((key) => /^\d{4}$/.test(key))
      .sort();
  }, [statsData]);

  // مصفوفة الصور والعناوين (محلية)
  const formsStatic = [
    { key: "form1", title: "موعد تقديم استمارة 1", icon: form_element },
    { key: "form2", title: "موعد تقديم استمارة 2", icon: form_element2 },
    { key: "interview", title: "موعد المقابلات النهائية", icon: meeting },
  ];

  // جلب بيانات التواريخ والأيام من الباك اند
  const { data: formsData = {}, isLoading: isFormsLoading } = useQuery({
    queryKey: ["formsData"],
    queryFn: async () => {
      const response = await Axios.get(`${SHOWFORMDATES}`);
      // await new Promise((resolve) => setTimeout(resolve, 500)); // ← تأخير وهمي
      return response.data;
    },
  });

  const { data: doctors = [], isLoading: isDoctorsLoading } = useQuery({
    queryKey: ["showDoctors"],
    queryFn: () => Axios.get(`${SHOWDOCTORS}`),
    select: (res) => res.data.data ?? [],
  });

  const selectedData = useMemo(() => {
    return (
      statsData[selectedYear] ?? {
        students_count: 0,
        groups_count: 0,
        doctor_count: 0,
        ideas_count: 0,
      }
    );
  }, [statsData, selectedYear]);

  const borderData = useMemo(
    () => [
      {
        boxColor: theme.palette.home.blue,
        icon: expand,
        title: "عدد الطلاب",
        value: selectedData.students_count,
      },
      {
        boxColor: theme.palette.home.green,
        icon: group,
        title: " عدد الغروبات",
        value: selectedData.groups_count,
      },
      {
        boxColor: theme.palette.home.orange,
        icon: ststus,
        title: "عدد المشرفين",
        value: selectedData.doctor_count,
      },
      {
        boxColor: theme.palette.home.red,
        icon: idea,
        title: " عدد الافكار",
        value: selectedData.ideas_count,
      },
    ],
    [selectedData, theme]
  );

  const { mutate: deleteIntrview, isLoading: deleting } = useMutation({
    mutationKey: ["deleteFinalInterview"],
    mutationFn: async () => {
      const res = await Axios.delete(`home/deleteFinalInterview`);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body);
    },
    onError: (err) => {
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  const heder = (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "1200px",
        height: "10%",
        mt: "26px",
        //   bgcolor:"red"
      }}
    >
      <Typography
        variant="h1"
        sx={{
          mr: "70px",
          fontSize: {
            xs: "33px",
            sm: "43px",
            md: "58px",
          },
          color: theme.palette.home.title,
        }}
      >
        لوحة التحكم
      </Typography>
      <Box
        sx={{
          display: "flex",
          width: "42%",
          height: "100%",
          //  bgcolor:"red",

          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Swtshh setMyMode={setMyMode} />
        <Button
          variant="contained"
          onClick={() => {
            setOpenInterview(true);
          }}
          sx={{
            fontSize: {
              xs: "12px",
              sm: "14px",
              md: "18px",
            },
            bgcolor: theme.palette.home.buttn,
            color: theme.palette.home.textbuttn,
            borderRadius: "24px",
            padding: "1px",
            pl: "9px",
            overflow: "hidden",
          }}
          startIcon={<FileDownloadOutlinedIcon sx={{ ml: "7px", mr: "1px" }} />}
        >
          توليد ملف المقابلات النهائية
        </Button>

        <Button
          variant="contained"
          onClick={() => {
            deleteIntrview();
          }}
          sx={{
            fontSize: {
              xs: "12px",
              sm: "14px",
              md: "18px",
            },
            bgcolor: theme.palette.home.red,
            color: theme.palette.neutral.light,
            borderRadius: "24px",
            padding: "1px",
            pl: "9px",
            overflow: "hidden",
            mr: "4px",
          }}
          startIcon={<HighlightOffIcon sx={{ ml: "7px", mr: "1px" }} />}
        >
          {deleting ? "جار الحذف" : "حذف ملف المقابلات النهائية"}
        </Button>
      </Box>
    </Box>
  );
  return (
    <>
      {openInterview && (
        <GenerateFinalInterviewFile setOpenInterview={setOpenInterview} />
      )}

      <Box
        component="main"
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          width: "100vw",
        }}
      >
        {/* هون الهيدر تبع الصفحة  */}
        {heder}
        {/* البوردر الرئيسي */}
        <Box
          component="section"
          sx={{
            display: "flex",
            width: "1118px",
            height: "32%",
            mr: "5%",
            mt: "2%",
            bgcolor: theme.palette.home.minborder,
            borderRadius: "25px",
          }}
        >
          {/* عنوان البوردر */}
          <Box
            sx={{
              display: {
                xs: "none",
                sm: "none",
                md: "flex",
              },
              flexDirection: "column",
              width: "20%",
              height: "100%",
              overflow: "hidden",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontSize: {
                  xs: "18px",
                  sm: "18px",
                  md: "38px",
                },
                color: theme.palette.home.titleminborder,
                mr: "25px",
              }}
            >
              {" "}
              إحصائية مفيدة !
            </Typography>
            <Typography variant="h5" sx={{ mr: "25px" }}>
              احصائيات مشوع{" "}
            </Typography>
            <Typography variant="h5" sx={{ mr: "25px" }}>
              {" "}
              السنة الرابعة في قسم{" "}
            </Typography>
            <Typography variant="h5" sx={{ mr: "25px" }}>
              هندسة البرمجيات
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: theme.palette.home.textminborder, mr: "25px" }}
            >
              {" "}
              ستظهر النتائج
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: theme.palette.home.textminborder, mr: "25px" }}
            >
              {" "}
              الإحصائية بشكل تلقائي
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: theme.palette.home.textminborder, mr: "25px" }}
            >
              {" "}
              خلال العام الحالي
            </Typography>
          </Box>
          {/* الجزء التاني من البوردر */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "80%",
              height: "100%",
              //       bgcolor:"red"
            }}
          >
            {/* أزرار السنوات */}
            <Box
              sx={{
                display: "flex",
                width: "90%",
                //    bgcolor: "green",
                mr: "60px",
              }}
            >
              {years.length === 0 ? (
                <Typography>جاري تحميل الإحصائيات...</Typography>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    //  alignItems: "flex-end",
                    width: "50%",
                    position: "relative",
                    flexDirection: "row-reverse",
                    //   bgcolor:"red"
                  }}
                >
                  {years.map((year) => (
                    <Box
                      key={year}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        flex: 1,
                        mt: "4px",
                      }}
                    >
                      <Typography
                        onClick={() => setSelectedYear(year)}
                        sx={{
                          cursor: "pointer",
                          color:
                            selectedYear === year
                              ? theme.palette.home.titleminborder
                              : theme.palette.home.textminborder,
                          fontWeight: selectedYear === year ? "bold" : "normal",
                          fontSize: "1.25rem",
                          transition: "color 0.2s",
                          mb: 0,
                        }}
                      >
                        {year}
                      </Typography>
                      <Box
                        sx={{
                          width: "100%",
                          height: "2px",
                          bgcolor:
                            selectedYear === year
                              ? theme.palette.home.titleminborder
                              : theme.palette.home.textminborder,
                          borderRadius: "2px",
                          transition: "background 0.2s",
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {/*  الحاوية تبع البوردرات الداخلية  */}
            <Box
              sx={{
                height: "80%",
                width: "100%",
                mt: "10px",
                display: "flex",
                alignItems: "center",
                gap: "20px",
                justifyContent: "space-evenly",
                // bgcolor:"red"
              }}
            >
              {isStatsLoading
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        width: "15%",
                        height: "65%",
                        bgcolor: theme.palette.home.inerborder,
                        position: "relative",
                        borderRadius: "15px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 1,
                      }}
                    >
                      <Skeleton variant="circular" width={50} height={50} />
                      <Skeleton
                        variant="text"
                        width="70%"
                        height={28}
                        sx={{ mt: 2 }}
                      />
                      <Skeleton variant="text" width="40%" height={36} />
                    </Box>
                  ))
                : borderData.map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        width: "15%",
                        height: "65%",
                        bgcolor: theme.palette.home.inerborder,
                        position: "relative",
                        borderRadius: "15px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Box
                        sx={{
                          height: "50px",
                          width: "50px",
                          borderRadius: "50%",
                          bgcolor: item.boxColor,
                          position: "absolute",
                          top: "-20px",
                          right: "31%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <img
                          src={item.icon}
                          alt="iconhome"
                          style={{ width: 22, height: 22 }}
                        />
                      </Box>
                      <Typography variant="h5" sx={{ mt: "30px" }}>
                        {item.title}
                      </Typography>
                      <Typography variant="h4" sx={{ color: item.boxColor }}>
                        {item.value}
                      </Typography>
                    </Box>
                  ))}
            </Box>
          </Box>
        </Box>
        {/* الجزء السفلي كامل */}
        <Box
          sx={{
            height: "45%",
            width: "1230px",
            mt: "20px",
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: "column",
              md: "row",
            },
            overflowY: {
              xs: "auto",
              sm: "auto",
              md: "visible",
            },
            overflowX: "hidden",
            "&::-webkit-scrollbar": {
              display: "none",
            },
            msOverflowStyle: "none",
            scrollbarWidth: "none",
            //   bgcolor:"yellow"
          }}
        >
          {/* من اجلك  */}
          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "row",
                sm: "row",
                md: "column",
              },
              height: "100%",
              width: {
                xs: "100%",
                sm: "100%",
                md: "35%",
              },
              alignItems: "start",
              overflowX: {
                xs: "auto",
                sm: "auto",
                md: "visible",
              },
              "&::-webkit-scrollbar": {
                display: "none",
              },
              //  bgcolor:"red"
            }}
          >
            <Typography
              variant="h3"
              sx={{
                mr: "80px",
                display: {
                  xs: "none",
                  sm: "none",
                  md: "flex",
                },
              }}
            >
              من أجلك
            </Typography>
            {/* تكرار البوكسات حسب البيانات */}
            {isFormsLoading
              ? Array.from({ length: 3 }).map((_, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: "flex",
                      width: {
                        xs: "30%",
                        sm: "92%",
                        md: "89%",
                      },
                      height: {
                        xs: "66%",
                        sm: "66%",
                        md: "20%",
                      },
                      bgcolor: theme.palette.home.buttn,
                      mr: {
                        xs: "12px",
                        sm: "40px",
                        md: "40px",
                      },
                      mt: "20px",
                      borderRadius: "50px",
                      alignItems: "center",
                      justifyContent: "space-evenly",
                      padding: "10px",
                    }}
                  >
                    {/* الأيقونة الوهمية */}
                    <Skeleton variant="circular" width={35} height={35} />

                    {/* النصوص الوهمية */}
                    <Box sx={{ width: "65%" }}>
                      <Skeleton height={28} width="80%" sx={{ mb: 1 }} />
                      <Skeleton height={20} width="100%" />
                    </Box>

                    {/* دائرة الأيام */}
                    <Skeleton variant="circular" width={50} height={50} />
                  </Box>
                ))
              : formsStatic.map((form, idx) => {
                  const backendData = formsData?.[form.key] || {};
                  const match = (backendData.remaining || "").match(
                    /^([0-9]+)(.*)$/
                  );
                  const dayNumber = match ? match[1] : "";
                  const dayWord = match ? match[2] : "";

                  return (
                    <Box
                      key={idx}
                      sx={{
                        display: "flex",
                        width: {
                          xs: "30%",
                          sm: "92%",
                          md: "89%",
                        },
                        height: {
                          xs: "66%",
                          sm: "66%",
                          md: "20%",
                        },
                        bgcolor: theme.palette.home.buttn,
                        mr: {
                          xs: "12px",
                          sm: "40px",
                          md: "40px",
                        },
                        mt: "20px",
                        borderRadius: "50px",
                        alignItems: "center",
                        justifyContent: "space-evenly",
                      }}
                    >
                      <img
                        src={form.icon}
                        alt="iconhome"
                        style={{
                          width: "35px",
                          height: "35px",
                          marginRight: "20px",
                        }}
                      />
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          height: "80%",
                          width: "65%",
                          mr: "7px",
                          mt: "1px",
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            fontSize: {
                              xs: "10px",
                              sm: "14px",
                              md: "22px",
                            },
                          }}
                        >
                          {form.title}
                        </Typography>
                        <Box
                          sx={{
                            width: "98%",
                            height: "40%",
                            bgcolor: theme.palette.home.start,
                            display: "flex",
                            alignItems: "center",
                            pl: "3px",
                            pr: "3px",
                            borderRadius: "12px",
                          }}
                        >
                          <Typography variant="p"> بدء :</Typography>
                          <Typography
                            variant="p"
                            sx={{
                              ml: "4px",
                              color: theme.palette.home.textbuttn,
                              mr: "3px",
                            }}
                          >
                            {backendData.start}
                          </Typography>
                          <Box
                            sx={{
                              height: "60%",
                              width: "1px",
                              bgcolor: "black",
                            }}
                          />
                          <Typography variant="p" sx={{ mr: "5px" }}>
                            انتهاء :
                          </Typography>
                          <Typography
                            variant="p"
                            sx={{
                              color: theme.palette.home.textbuttn,
                              mr: "3px",
                            }}
                          >
                            {backendData.end}
                          </Typography>
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          height: "50px",
                          width: "50px",
                          borderRadius: "50%",
                          bgcolor: theme.palette.home.titleminborder,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          ml: "13px",
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{ lineHeight: 0.5, display: "inline-block" }}
                        >
                          <span
                            style={{
                              display: "block",
                              marginBottom: "0px",
                              color: theme.palette.neutral.light,
                            }}
                          >
                            {dayNumber}
                          </span>
                          <span
                            style={{
                              fontSize: "0.85em",
                              color: theme.palette.neutral.light,
                            }}
                          >
                            {dayWord}
                          </span>
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
          </Box>
          {/* القسم الثاني من الجزء السفلي  */}
          <Box
            component="section"
            sx={{
              width: {
                xs: "100%",
                sm: "100%",
                md: "70%",
              },
              height: "100%",
              display: "flex",
              flexDirection: "column",
              //    bgcolor:"blue"
            }}
          >
            <Typography variant="h3" sx={{ mr: "20px" }}>
              مشرفينا الاعزاء
            </Typography>
            {/* حاوية المشرفين  */}
            {/* حاوية المشرفين  */}
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                mt: "11px",
                overflowX: "auto",
                overflowY: "hidden",
                "&::-webkit-scrollbar": { display: "none" },
                msOverflowStyle: "none",
                scrollbarWidth: "none",
              }}
            >
              {isDoctorsLoading ? (
                // حالة التحميل
                Array.from({ length: 4 }).map((_, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      height: "90%",
                      width: "22%",
                      mr: "20px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Skeleton
                      variant="rectangular"
                      sx={{ height: "65%", width: "95%", borderRadius: "12px" }}
                    />
                    <Skeleton
                      variant="text"
                      sx={{
                        bgcolor: theme.palette.home.minborder,
                        mt: "15px",
                        width: "95%",
                        height: "40px",
                        borderRadius: "10px",
                      }}
                    />
                  </Box>
                ))
              ) : doctors.length === 0 ? (
                // حالة عدم وجود مشرفين
                <Box
                  sx={{
                    width: "100%",
                    textAlign: "center",
                    py: 4,
                  }}
                >
                  <Typography variant="h6" color="text.secondary">
                    لا يوجد مشرفين
                  </Typography>
                </Box>
              ) : (
                // عرض المشرفين
                doctors.map((doctor) => (
                  <Box
                    key={doctor.id}
                    sx={{
                      height: "90%",
                      width: "22%",
                      mr: "20px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Box
                      component="img"
                      src={doctor.profile_image || qqq}
                      onError={(e) => {
                        e.currentTarget.src = qqq;
                      }}
                      sx={{
                        height: "65%",
                        width: "95%",
                        borderRadius: "12px",
                        objectFit: "cover",
                      }}
                    />
                    <Typography
                      variant="h5"
                      sx={{
                        bgcolor: theme.palette.home.minborder,
                        mt: "15px",
                        width: "95%",
                        textAlign: "center",
                        border: "1px solid",
                        borderColor: theme.palette.home.titleminborder,
                        color: theme.palette.home.titleminborder,
                        borderRadius: "10px",
                      }}
                    >
                      {doctor.name}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}
