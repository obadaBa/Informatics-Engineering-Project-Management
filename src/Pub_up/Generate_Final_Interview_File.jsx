import {
  Avatar,
  Box,
  Button,
  Skeleton,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import { COMMITTEE_AND_PERIOD } from "../Api/api";
import { useQuery } from "@tanstack/react-query";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { Axios } from "../Api/axios";

const dayShort = {
  Sunday: "S",
  Monday: "M",
  Tuesday: "T",
  Wednesday: "W",
  Thursday: "Th",
  Friday: "F",
  Saturday: "Sa",
};

const dayNameAr = {
  Sunday: "الأحد",
  Monday: "الاثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
  Friday: "الجمعة",
  Saturday: "السبت",
};

const formatDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`; // بدون timezone shifts
};

const Generate_Final_Interview_File = ({ setOpenInterview }) => {
  const theme = useTheme();
  const [isClosing, setIsClosing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["committeePeriod"],
    queryFn: async () => {
      const res = await Axios.get(COMMITTEE_AND_PERIOD);
      return res.data;
    },
    select: (res) => {
      const committees = (res?.committees ?? []).map((c, idx) => ({
        id: idx + 1,
        name: `اللجنة ${idx + 1}`,
        members: [
          { id: 1, name: c.firstName, image: c.firstImage },
          { id: 2, name: c.secondName, image: c.secondImage },
        ],
        chairman: c.supervisor,
      }));
      return {
        committees,
        period: res?.interview_periods ?? null,
      };
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.title ||
        err?.message ||
        "تعذر جلب بيانات اللجان وفترة المقابلات";
      showErrorToast(msg);
    },
  });

  const committees = data?.committees ?? [];
  const period = data?.period ?? null;
  const [downloading, setDownloading] = useState(false);
  const handleDownload = async () => {
    try {
      setDownloading(true);
      const res = await Axios.get("home/downloadFinalInterview", {
        responseType: "blob",
        validateStatus: () => true,
      });

      const contentType = res.headers?.["content-type"] || "";
      const isPdf = contentType.includes("application/pdf");
      const isOk = res.status >= 200 && res.status < 300;

      if (isOk && isPdf) {
        let filename = "Interview.pdf";
        const dispo = res.headers?.["content-disposition"];
        if (dispo) {
          const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(
            dispo
          );
          if (m) filename = decodeURIComponent(m[1] || m[2]);
        }
        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showSuccessToast("تم توليد إعلان المقابلات بنجاح");
        return;
      }
      const text = await res.data.text().catch(() => "");
      let title = "تعذر توليد إعلان المقابلات";
      let body = text;

      try {
        const json = JSON.parse(text);
        title = json?.title || title;
        body = json?.body || body;
      } catch {}

      showErrorToast(`${title}${body ? " - " + body : ""}`);
    } catch (err) {
      const msg =
        err?.response?.data?.title ||
        err?.message ||
        "حدث خطأ غير متوقع أثناء التوليد";
      showErrorToast(msg);
    } finally {
      setDownloading(false);
    }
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
        top: 0,
        left: 0,
        zIndex: 1300,
        transition: "all 0.5s ease-in-out",
        opacity: 1,
        animation: isClosing
          ? "fadeOut 0.5s ease-in-out"
          : "fadeIn 0.5s ease-in-out",
        "@keyframes fadeIn": { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        "@keyframes fadeOut": { "0%": { opacity: 1 }, "100%": { opacity: 0 } },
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
        {/* الهيدر */}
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
              height: "60%",
              textAlign: "center",
              borderRadius: "18px",
              color: theme.palette.profile.title,
            }}
          >
            توليد ملف المقابلات النهائية
          </Typography>

          <Box
            component="button"
            onClick={() => {
              setIsClosing(true);
              setTimeout(() => setOpenInterview(false), 500);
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

        {/* المحتوى */}
        <Box
          sx={{
            width: "100%",
            height: "80%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* القسم الأول: اللجان */}
          <Box
            component="section"
            sx={{
              width: "100%",
              height: "45%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* عنوان القسم */}
            <Box
              sx={{
                width: "100%",
                display: "flex",
                height: "35%",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  width: "190px",
                  height: "43px",
                  mr: "40px",
                  bgcolor: theme.palette.GenerateFinal.title,
                  borderRadius: "11px",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    textAlign: "center",
                    color: theme.palette.GenerateFinal.texttitle,
                  }}
                >
                  لجان المقابلة
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "43px",
                  width: "43px",
                  borderRadius: "8px",
                  bgcolor: theme.palette.GenerateFinal.edit,
                  mr: "20px",
                }}
              >
                <BorderColorOutlinedIcon
                  sx={{ color: "white", fontSize: "28px" }}
                />
              </Box>
            </Box>

            {/* الحاوية تبع اللجان */}
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                overflowX: "auto",
                "&::-webkit-scrollbar": { display: "none" },
                msOverflowStyle: "none",
                scrollbarWidth: "none",
              }}
            >
              {isLoading
                ? [...Array(4)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: "25%",
                        height: "85%",
                        mr: "30px",
                        bgcolor: theme.palette.GenerateFinal.bgborder,
                        border: "4px solid",
                        borderColor: theme.palette.GenerateFinal.border,
                        borderRadius: "18px",
                        display: "flex",
                        flexDirection: "column",
                        flexShrink: 0,
                        p: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          height: "50%",
                          alignItems: "center",
                        }}
                      >
                        <Skeleton
                          variant="text"
                          sx={{ mr: "10px", width: "50%" }}
                          height={26}
                        />
                        <Box
                          sx={{
                            display: "flex",
                            height: "100%",
                            width: "90%",
                            alignItems: "center",
                            overflowX: "auto",
                            "&::-webkit-scrollbar": { display: "none" },
                            msOverflowStyle: "none",
                            scrollbarWidth: "none",
                            gap: 1,
                          }}
                        >
                          {[...Array(3)].map((__, j) => (
                            <Skeleton
                              key={j}
                              variant="circular"
                              width={35}
                              height={35}
                            />
                          ))}
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          height: "50%",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Skeleton variant="text" width={100} height={26} />
                        <Skeleton variant="text" width="50%" height={26} />
                      </Box>
                    </Box>
                  ))
                : committees.map((committee) => (
                    <Box
                      key={committee.id}
                      sx={{
                        width: "25%",
                        height: "85%",
                        mr: "30px",
                        bgcolor: theme.palette.GenerateFinal.bgborder,
                        border: "4px solid",
                        borderColor: theme.palette.GenerateFinal.border,
                        borderRadius: "18px",
                        display: "flex",
                        flexDirection: "column",
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          height: "50%",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{ mr: "10px", width: "20%" }}
                        >
                          {committee.name}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            height: "100%",
                            width: "40%",
                            alignItems: "center",
                            overflowX: "auto",
                            "&::-webkit-scrollbar": { display: "none" },
                            msOverflowStyle: "none",
                            scrollbarWidth: "none",
                          }}
                        >
                          {committee.members.map((member) => (
                            <Tooltip
                              key={member.id}
                              title={
                                <Typography
                                  sx={{ fontSize: "20px", fontWeight: 700 }}
                                >
                                  {member.name}
                                </Typography>
                              }
                              arrow
                              placement="top"
                            >
                              <Avatar
                                component="button"
                                alt={member.name}
                                src={member.image}
                                sx={{
                                  width: 35,
                                  height: 35,
                                  border: "none",
                                  mr: "5px",
                                  flexShrink: 0,
                                }}
                              />
                            </Tooltip>
                          ))}
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          height: "50%",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{ mr: "10px", width: "30%" }}
                        >
                          رئيس اللجنة
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ color: theme.palette.GenerateFinal.texttitle }}
                        >
                          {committee.chairman}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
            </Box>
          </Box>

          {/* القسم الثاني: موعد المقابلات النهائية */}
          <Box
            component="section"
            sx={{
              width: "100%",
              height: "35%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                width: "100%",
                display: "flex",
                height: "35%",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  width: "290px",
                  height: "43px",
                  mr: "40px",
                  bgcolor: theme.palette.GenerateFinal.title,
                  borderRadius: "11px",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    textAlign: "center",
                    color: theme.palette.GenerateFinal.texttitle,
                  }}
                >
                  موعد المقابلات النهائية
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "43px",
                  width: "43px",
                  borderRadius: "8px",
                  bgcolor: theme.palette.GenerateFinal.edit,
                  mr: "20px",
                }}
              >
                <BorderColorOutlinedIcon
                  sx={{ color: "white", fontSize: "28px" }}
                />
              </Box>
            </Box>

            {/* التاريخ + الأيام */}
            <Box
              sx={{
                height: "65%",
                width: "100%",
                display: "flex",
                alignItems: "center",
                mt: "5px",
              }}
            >
              {/* تاريخ البدء */}
              <Box
                sx={{
                  height: "100%",
                  width: "30%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Typography variant="h6" sx={{ mr: "40px" }}>
                  تاريخ البدء
                </Typography>
                <Box
                  sx={{
                    width: "80%",
                    height: "35px",
                    mr: "30px",
                    borderRadius: "18px",
                    bgcolor: theme.palette.GenerateFinal.date,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {isLoading ? (
                    <Skeleton variant="text" width={100} sx={{ ml: 2 }} />
                  ) : (
                    <Typography
                      variant="body1"
                      sx={{
                        mr: "20px",
                        color: theme.palette.GenerateFinal.textdate,
                      }}
                    >
                      {formatDate(period?.start_date)}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* تاريخ الانتهاء */}
              <Box
                sx={{
                  height: "100%",
                  width: "30%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Typography variant="h6" sx={{ mr: "40px" }}>
                  تاريخ الانتهاء
                </Typography>
                <Box
                  sx={{
                    width: "80%",
                    height: "35px",
                    mr: "30px",
                    borderRadius: "18px",
                    bgcolor: theme.palette.GenerateFinal.date,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {isLoading ? (
                    <Skeleton variant="text" width={100} sx={{ ml: 2 }} />
                  ) : (
                    <Typography
                      variant="body1"
                      sx={{
                        mr: "20px",
                        color: theme.palette.GenerateFinal.textdate,
                      }}
                    >
                      {formatDate(period?.end_date)}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* الأيام من الـ API (مع تكرار إن وجد) */}
              <Box
                sx={{
                  width: "40%",
                  height: "40%",
                  display: "flex",
                  gap: "7px",
                  overflowX: "auto",
                  overflowY: "hidden",
                  "&::-webkit-scrollbar": { display: "none" },
                  msOverflowStyle: "none",
                  scrollbarWidth: "none",
                }}
              >
                {isLoading ? (
                  [...Array(6)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        height: "40px",
                        width: "40px",
                        flexShrink: 0,
                        borderRadius: "50%",
                        bgcolor: theme.palette.GenerateFinal.day,
                        boxShadow: "inset 0px 2px 6px #00000029",
                        opacity: 0.6,
                      }}
                    />
                  ))
                ) : period?.days?.length ? (
                  period.days.map((day, i) => (
                    <Tooltip
                      key={`${day}-${i}`}
                      title={
                        <Typography sx={{ fontSize: "18px", fontWeight: 700 }}>
                          {dayNameAr[day] ?? day}
                        </Typography>
                      }
                      arrow
                      placement="top"
                    >
                      <Box
                        sx={{
                          height: "40px",
                          width: "40px",
                          flexShrink: 0,
                          borderRadius: "50%",
                          bgcolor: theme.palette.GenerateFinal.day,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "inset 0px 2px 6px #00000029",
                          opacity: 1,
                        }}
                      >
                        <Typography
                          variant="h4"
                          sx={{ color: theme.palette.GenerateFinal.textday }}
                        >
                          {dayShort[day] ?? day?.slice(0, 2)}
                        </Typography>
                      </Box>
                    </Tooltip>
                  ))
                ) : (
                  <Typography sx={{ color: theme.palette.text.secondary }}>
                    لا توجد أيام محددة
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          {/* القسم الثالث: مدة المقابلة + زر توليد */}
          <Box
            sx={{
              height: "20%",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                width: "50%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                gap: "20px",
              }}
            ></Box>

            <Button
              onClick={handleDownload}
              disabled={downloading}
              variant="contained"
              sx={{
                bgcolor: theme.palette.profile.title,
                width: "140px",
                height: "40px",
                fontSize: "20px",
                borderRadius: "6px",
                ml: "40px",
              }}
            >
              {downloading ? "جارٍ توليد  ..." : "توليد  "}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Generate_Final_Interview_File;
