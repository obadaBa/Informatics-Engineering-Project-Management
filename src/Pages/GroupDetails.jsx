import {
  Box,
  Button,
  Grid,
  Typography,
  useTheme,
  Tooltip,
} from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useLocation, useNavigate } from "react-router-dom";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import Person4OutlinedIcon from "@mui/icons-material/Person4Outlined";
import TheaterComedyOutlinedIcon from "@mui/icons-material/TheaterComedyOutlined";
import profileImg from "../Assets/profile.png";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import FormatAlignLeftOutlinedIcon from "@mui/icons-material/FormatAlignLeftOutlined";
import TipsAndUpdatesOutlinedIcon from "@mui/icons-material/TipsAndUpdatesOutlined";
import DigitBoxes from "../logic/DigitBoxes";
import { useQuery } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { SHOWGROUPDETAILS } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useState } from "react";
import img_noresult from "../Assets/photo_noresult-23.svg";

export default function GroupDetails() {
  const nav = useNavigate();
  const theme = useTheme();
  const { state } = useLocation();
  const groupId = state?.groupId;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["groupDetails", groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const res = await Axios.get(`${SHOWGROUPDETAILS}/${groupId}`);
      return res.data;
    },
    select: (res) => {
      const main = res?.Main ?? {};
      const interview = res?.interview_information ?? {};
      const forms = res?.forms_information ?? {};
      const pg = res?.project_grade ?? {};

      const rawMembers = Array.isArray(res?.group_member)
        ? res.group_member
        : [];
      const cleanSpec = (s) => (s ?? "").replace(/#/g, "").trim();

      const members = rawMembers.map((m, idx) => ({
        id: idx + 1,
        name: m?.name ?? "-",
        image: m?.image || profileImg,
        specialty: cleanSpec(m?.speciality),
        status: m?.status ?? "",
      }));

      const supRaw = pg?.committee?.supervisor;
      const memRaw = pg?.committee?.member;

      const supervisor =
        supRaw && (supRaw.name || supRaw.image)
          ? { name: supRaw.name ?? "", image: supRaw.image ?? "" }
          : null;

      const member =
        memRaw && (memRaw.name || memRaw.image)
          ? { name: memRaw.name ?? "", image: memRaw.image ?? "" }
          : null;

      return {
        main: {
          groupName: main.group_name ?? "-",
          leaderName: main.leader_name ?? "-",
          membersCount: main.members_count ?? "0/0",
        },
        members,
        interview_information: {
          date: interview.date ?? "-",
          time: interview.time ?? "-",
          day: interview.day ?? "-",
        },
        forms_information: {
          supervisor_name: forms.supervisor_name ?? "-",
          form1_date: forms.form1_date ?? "-",
          form2_date: forms.form2_date ?? "-",
        },
        project_grade: {
          presentation: Number(pg.presentation_grade ?? 0),
          project: Number(pg.project_grade ?? 0),
          total: Number(pg.total_grade ?? 0),
          students: Array.isArray(pg.students)
            ? pg.students.map((s) => ({
                name: s?.name ?? "-",
                image: s?.image || profileImg,
              }))
            : [],
          committee: {
            supervisor,
            member,
          },
          excluded: Array.isArray(pg.excluded_students)
            ? pg.excluded_students.map((s) => ({
                name: s?.name ?? "-",
                image: s?.image || profileImg,
              }))
            : [],
        },
      };
    },
  });

  const main = data?.main;
  const members = data?.members ?? [];
  const interview_information = data?.interview_information;
  const forms_information = data?.forms_information;
  const pg = data?.project_grade;

  const evals = [
    { label: "التقييم المرحلي", score: pg?.presentation ?? 0 },
    { label: "التقييم النهائي", score: pg?.project ?? 0 },
    { label: "العلامة النهائية", score: pg?.total ?? 0 },
  ];

  const [downloadingForm1, setDownloadingForm1] = useState(false);
  const [downloadingForm2, setDownloadingForm2] = useState(false);
  const downloadForm = async (which) => {
    const setLoading = which === 1 ? setDownloadingForm1 : setDownloadingForm2;
    const url =
      which === 1
        ? `groupManagement/downloadFormOne/${groupId}`
        : `groupManagement/downloadFormTwo/${groupId}`;

    try {
      setLoading(true);
      const res = await Axios.get(url, {
        responseType: "blob",
        validateStatus: () => true,
      });

      const contentType = res.headers?.["content-type"] || "";
      const isPdf = contentType.includes("application/pdf");
      const isOk = res.status >= 200 && res.status < 300;

      if (isOk && isPdf) {
        let filename = which === 1 ? "FormOne.pdf" : "FormTwo.pdf";
        const dispo = res.headers?.["content-disposition"];
        if (dispo) {
          const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(
            dispo
          );
          if (m) filename = decodeURIComponent(m[1] || m[2]);
        }
        const urlObj = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = urlObj;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(urlObj);
        showSuccessToast(`تم تنزيل استمارة${which} بنجاح`);
        return;
      }

      let text = "";
      if (res?.data && typeof res.data.text === "function") {
        try {
          text = await res.data.text();
        } catch {
          text = "";
        }
      }
      let title = "لا يمكنك اجراء هذه العملية";
      let body = text || "";

      try {
        const json = JSON.parse(text || "{}");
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
      setLoading(false);
    }
  };
  if (!groupId) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 1 }}>
          لا توجد مجموعة محددة
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          يُرجى الرجوع واختيار مجموعة من الصفحة السابقة.
        </Typography>
        <Button variant="contained" onClick={() => nav(-1)}>
          رجوع
        </Button>
      </Box>
    );
  }
  if (!groupId) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 1 }}>
          لا توجد مجموعة محددة
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          يُرجى الرجوع واختيار مجموعة من الصفحة السابقة.
        </Typography>
        <Button variant="contained" onClick={() => nav(-1)}>
          رجوع
        </Button>
      </Box>
    );
  }

  if (isError) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h5" color="error" sx={{ mb: 1 }}>
          صار خطأ أثناء جلب بيانات المجموعة
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {String(error?.message || "حاول لاحقاً")}
        </Typography>
        <Button variant="contained" onClick={() => nav(-1)}>
          رجوع
        </Button>
      </Box>
    );
  }
  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* عنوان الصفحة */}
      <Box
        component="header"
        sx={{
          width: "95%",
          height: "12%",
          mr: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h3">تفاصيل الغروب</Typography>
        <Box
          component="button"
          onClick={() => nav(-1)}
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
            sx={{ fontSize: "45px", color: theme.palette.neutral.dark }}
          >
            رجوع
          </Typography>
          <ArrowBackIosIcon
            sx={{ fontSize: "60px", color: theme.palette.neutral.dark }}
          />
        </Box>
      </Box>

      {/*  جسم الصفحة */}
      <Box sx={{ height: "88%", width: "100%", display: "flex" }}>
        {/* القسم الاول */}
        <Box
          sx={{
            height: "100%",
            width: "50%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* عنوان الفقرة الاولى */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "5%",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupDetails.Paragraph_Title,
                color: theme.palette.GroupDetails.Paragraph_text,
                mr: "40px",
                width: "130px",
                height: "38px",
                borderRadius: "7px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              رئيسية
            </Typography>
            <Box
              sx={{
                height: "2px",
                width: "69%",
                bgcolor: theme.palette.GroupDetails.line,
              }}
            />
          </Box>

          {/* كرت المعلومات الرئيسية */}
          <Box
            sx={{
              width: "85%",
              height: "32%",
              border: "2px solid",
              mr: "40px",
              mt: "20px",
              borderRadius: "5px",
              borderColor: theme.palette.GroupDetails.bordercard,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* اسم الغروب */}
            <Box
              sx={{
                width: "100%",
                height: "33%",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <ClearAllIcon
                sx={{
                  fontSize: "40px",
                  color: theme.palette.GroupDetails.Paragraph_text,
                  mr: "20px",
                }}
              />
              <Typography variant="h4"> اسم الغروب :</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text, mr: "40px" }}
              >
                {isLoading ? "..." : main?.groupName}
              </Typography>
            </Box>

            <Box
              sx={{
                width: "70%",
                height: "2px",
                bgcolor: theme.palette.GroupDetails.cardline,
                mr: "90px",
              }}
            />

            {/* اسم المشرف */}
            <Box
              sx={{
                width: "100%",
                height: "33%",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Person4OutlinedIcon
                sx={{
                  fontSize: "40px",
                  color: theme.palette.GroupDetails.Paragraph_text,
                  mr: "20px",
                }}
              />
              <Typography variant="h4"> مشرف الغروب :</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text, mr: "40px" }}
              >
                {isLoading ? "..." : main?.leaderName}
              </Typography>
            </Box>

            <Box
              sx={{
                width: "70%",
                height: "2px",
                bgcolor: theme.palette.GroupDetails.cardline,
                mr: "90px",
              }}
            />

            {/* عدد الأعضاء */}
            <Box
              sx={{
                width: "100%",
                height: "33%",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <TheaterComedyOutlinedIcon
                sx={{
                  fontSize: "40px",
                  color: theme.palette.GroupDetails.Paragraph_text,
                  mr: "20px",
                }}
              />
              <Typography variant="h4"> عدد الأعضاء :</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text, mr: "40px" }}
              >
                {isLoading ? "..." : main?.membersCount}
              </Typography>
            </Box>
          </Box>

          {/* عنوان الفقرة الثانية */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "5%",
              alignItems: "center",
              mt: "20px",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupDetails.Paragraph_Title,
                color: theme.palette.GroupDetails.Paragraph_text,
                mr: "40px",
                width: "149px",
                height: "49px",
                borderRadius: "7px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              أعضاء الغروب
            </Typography>
            <Box
              sx={{
                height: "2px",
                width: "67%",
                bgcolor: theme.palette.GroupDetails.line,
              }}
            />
          </Box>

          {/* أعضاء الغروب */}
          <Grid
            container
            columnSpacing={2}
            rowSpacing={0}
            sx={{ width: "100%", height: "51%", mt: "15px" }}
          >
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Grid
                  key={`sk-${i}`}
                  item
                  xs={6}
                  sx={{ width: "40%", height: "27%", mr: "40px" }}
                >
                  <Box
                    sx={{
                      height: "100px",
                      bgcolor: theme.palette.action.hover,
                      borderRadius: "10px",
                    }}
                  />
                </Grid>
              ))
            ) : members.length > 0 ? (
              members.map((member, i) => (
                <Grid
                  key={member?.id ?? `m-${i}`}
                  item
                  xs={6}
                  sx={{
                    width: "40%",
                    height: "27%",
                    mr: "40px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      width: "100%",
                      height: "70%",
                      border: "2px solid",
                      borderColor: theme.palette.GroupDetails.bordername,
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      p: "6px",
                      gap: "10px",
                    }}
                  >
                    {/* صورة */}
                    <Box
                      component="img"
                      src={member.image}
                      onError={(e) => {
                        e.currentTarget.src = profileImg;
                      }}
                      sx={{
                        height: "90%",
                        width: "20%",
                        borderRadius: "10px",
                        objectFit: "cover",
                      }}
                    />

                    {/* الاسم + التخصص */}
                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <Typography sx={{ fontSize: "20px" }}>
                        {member.name}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          bgcolor: theme.palette.GroupMangment.bggroup,
                          color: theme.palette.GroupMangment.textgroup,
                          height: "21px",
                          width: "fit-content",
                          px: 1,
                          borderRadius: "5px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        title={`#${member.specialty}`}
                      >
                        #{member.specialty}
                      </Typography>
                    </Box>

                    {/* حالة/سنة الطالب */}
                    <Typography
                      variant="body1"
                      sx={{
                        bgcolor: /إعادة|اعادة/.test(member.status)
                          ? "#FF5757"
                          : theme.palette.GroupDetails.green,
                        color: theme.palette.GroupDetails.butntext,
                        height: "30%",
                        minWidth: "25%",
                        px: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "8px",
                        mt: "4px",
                        textAlign: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {member.status}
                    </Typography>
                  </Box>
                </Grid>
              ))
            ) : (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Box
                  component="img"
                  src={img_noresult}
                  alt="لا يوجد أعضاء"
                  sx={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "12px",
                    objectFit: "contain",
                  }}
                />
              </Box>
            )}
          </Grid>
        </Box>

        {/* القسم الثاني */}
        <Box sx={{ width: "50%", height: "100%" }}>
          {/* عنوان الفقرة الاولى */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "5%",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupDetails.Paragraph_Title,
                color: theme.palette.GroupDetails.Paragraph_text,
                width: "199px",
                height: "38px",
                borderRadius: "7px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              معلومات المقابلة
            </Typography>
            <Box
              sx={{
                height: "2px",
                width: "71%",
                bgcolor: theme.palette.GroupDetails.line,
              }}
            />
          </Box>

          {/* أوقات المقابلات */}
          <Box
            sx={{
              width: "100%",
              height: "22%",
              display: "flex",
              alignItems: "center",
              gap: "24px",
            }}
          >
            {/* وقت */}
            <Box
              sx={{
                height: "80%",
                width: "30%",
                border: "2px solid",
                borderRadius: "4px",
                borderColor: theme.palette.GroupDetails.bordercard,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.Paragraph_text }}
              >
                وقت المقابلة :
              </Typography>
              <Box
                sx={{
                  width: "70%",
                  mt: "3px",
                  height: "30%",
                  bgcolor: theme.palette.GroupDetails.timebox,
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{ color: theme.palette.GroupDetails.text }}
                >
                  {isLoading ? "...." : interview_information?.time}
                </Typography>
              </Box>
            </Box>

            {/* يوم */}
            <Box
              sx={{
                height: "80%",
                width: "30%",
                border: "2px solid",
                borderRadius: "4px",
                borderColor: theme.palette.GroupDetails.green,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.green }}
              >
                يوم المقابلة :
              </Typography>
              <Box
                sx={{
                  width: "70%",
                  height: "30%",
                  bgcolor: theme.palette.GroupDetails.timebox,
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mt: "3px",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{ color: theme.palette.GroupDetails.text }}
                >
                  {isLoading ? "...." : interview_information?.day}
                </Typography>
              </Box>
            </Box>

            {/* تاريخ */}
            <Box
              sx={{
                height: "80%",
                width: "30%",
                border: "2px solid",
                borderRadius: "4px",
                borderColor: theme.palette.GroupDetails.orange,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.orange }}
              >
                تاريخ المقابلة :
              </Typography>
              <Box
                sx={{
                  mt: "3px",
                  width: "70%",
                  height: "30%",
                  bgcolor: theme.palette.GroupDetails.timebox,
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h4"
                  sx={{ color: theme.palette.GroupDetails.text }}
                >
                  {isLoading ? "...." : interview_information?.date}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* عنوان الفقرة الثانية */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "5%",
              alignItems: "center",
              mt: "12px",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupDetails.Paragraph_Title,
                color: theme.palette.GroupDetails.Paragraph_text,
                width: "209px",
                height: "38px",
                borderRadius: "7px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              معلومات المشروع
            </Typography>
            <Box
              sx={{
                height: "2px",
                width: "70%",
                bgcolor: theme.palette.GroupDetails.line,
              }}
            />
          </Box>

          {/* معلومات المشروع */}
          <Box
            sx={{
              height: "31%",
              width: "100%",
              display: "flex",
              alignItems: "center",
            }}
          >
            {/* المشرف */}
            <Box
              sx={{
                height: "90%",
                width: "25%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <SchoolOutlinedIcon
                sx={{
                  fontSize: "45px",
                  color: theme.palette.GroupDetails.Paragraph_text,
                  mt: "20px",
                }}
              />
              <Typography variant="h4">المشرف</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text }}
              >
                {isLoading ? "...." : forms_information?.supervisor_name}
              </Typography>
            </Box>

            <Box
              sx={{
                height: "70%",
                width: "3px",
                bgcolor: theme.palette.GroupDetails.informationline,
              }}
            />

            {/* استمارة 1 */}
            <Box
              sx={{
                height: "90%",
                width: "25%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <FormatAlignLeftOutlinedIcon
                sx={{
                  fontSize: "45px",
                  color: theme.palette.GroupDetails.green,
                  mt: "20px",
                }}
              />
              <Typography variant="h4">استمارة 1</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text }}
              >
                {isLoading ? "...." : forms_information?.form1_date}
              </Typography>
            </Box>

            <Box
              sx={{
                height: "70%",
                width: "3px",
                bgcolor: theme.palette.GroupDetails.informationline,
              }}
            />

            {/* استمارة 2 */}
            <Box
              sx={{
                height: "90%",
                width: "25%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <TipsAndUpdatesOutlinedIcon
                sx={{
                  fontSize: "45px",
                  color: theme.palette.GroupDetails.orange,
                  mt: "20px",
                }}
              />
              <Typography variant="h4">استمارة 2</Typography>
              <Typography
                variant="h4"
                sx={{ color: theme.palette.GroupDetails.text }}
              >
                {isLoading ? "...." : forms_information?.form2_date}
              </Typography>
            </Box>

            {/* الأزرار */}
            <Box
              sx={{
                height: "90%",
                width: "25%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Button
                variant="contained"
                onClick={() => downloadForm(1)}
                disabled={downloadingForm1}
                sx={{
                  mt: "20px",
                  bgcolor: theme.palette.GroupDetails.butn,
                  color: theme.palette.GroupDetails.butntext,
                  fontSize: "18px",
                }}
              >
                {downloadingForm1 ? "جار التنزيل...." : "تنزيل الاستمارة 1"}
              </Button>
              <Button
                variant="outlined"
                onClick={() => downloadForm(2)}
                disabled={downloadingForm2}
                sx={{
                  mt: "20px",
                  color: theme.palette.GroupDetails.butn,
                  fontSize: "18px",
                }}
              >
                {downloadingForm2 ? "جار التنزيل...." : "تنزيل الاستمارة 2"}
              </Button>
            </Box>
          </Box>

          {/* عنوان الفقرة الثالثة */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "5%",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupDetails.Paragraph_Title,
                color: theme.palette.GroupDetails.Paragraph_text,
                width: "209px",
                height: "38px",
                borderRadius: "7px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              علامات المشروع
            </Typography>
            <Box
              sx={{
                height: "2px",
                width: "70%",
                bgcolor: theme.palette.GroupDetails.line,
              }}
            />
          </Box>

          {/* علامات المشروع */}
          <Box
            sx={{
              width: "100%",
              height: "30%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* المربع الأول */}
            <Box
              sx={{
                height: "80%",
                width: "55%",
                border: "2.4px solid",
                borderRadius: "5px",
                borderColor: theme.palette.GroupDetails.bordername,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* حاوية العلامات */}
              <Box
                sx={{
                  width: "100%",
                  height: "49%",
                  display: "flex",
                  justifyContent: "space-around",
                  mt: "5px",
                }}
              >
                {evals.map((evall, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: "32%",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: "85%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: theme.palette.GroupDetails.butn,
                        borderRadius: "9px",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          color: theme.palette.GroupDetails.butntext,
                          p: "0px",
                        }}
                      >
                        {evall.label}
                      </Typography>
                    </Box>
                    <DigitBoxes number={isLoading ? 0 : Number(evall.score)} />
                  </Box>
                ))}
              </Box>

              <Typography variant="h6" sx={{ mr: "13px" }}>
                الطلاب التي نالت هذه العلامة :
              </Typography>

              {/* صور الطلاب الذين نالوا العلامة  */}
              <Box
                sx={{
                  width: "96%",
                  height: "40%",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  mr: "13px",
                }}
              >
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <Box
                      key={`sk-s-${idx}`}
                      sx={{
                        height: "90%",
                        width: "9%",
                        borderRadius: "8px",
                        bgcolor: theme.palette.action.hover,
                      }}
                    />
                  ))
                ) : pg?.students?.length ? (
                  pg.students.map((s, idx) => (
                    <Tooltip key={idx} title={s.name} arrow>
                      <Box
                        component="img"
                        src={s.image}
                        alt={s.name}
                        onError={(e) => {
                          e.currentTarget.src = profileImg;
                        }}
                        sx={{
                          height: "90%",
                          width: "9%",
                          borderRadius: "8px",
                          objectFit: "cover",
                          border: "none",
                        }}
                      />
                    </Tooltip>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    لا يوجد طلاب
                  </Typography>
                )}
              </Box>
            </Box>

            {/* المربع الثاني (اللجنة والمستبعدين) */}
            <Box
              sx={{
                height: "80%",
                width: "40%",
                border: "2.4px solid",
                borderRadius: "5px",
                borderColor: theme.palette.GroupDetails.bordername,
                display: "flex",
                flexDirection: "column",
                ml: "19px",
              }}
            >
              <Typography variant="h5" sx={{ mr: "13px" }}>
                اللجنة المقابلة لديها :
              </Typography>

              {/* صور أعضاء اللجنة */}

              <Box
                sx={{
                  width: "96%",
                  height: "40%",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  mr: "13px",
                }}
              >
                {isLoading
                  ? Array.from({ length: 2 }).map((_, idx) => (
                      <Box
                        key={`sk-c-${idx}`}
                        sx={{
                          height: "90%",
                          width: "15%",
                          borderRadius: "8px",
                          bgcolor: theme.palette.action.hover,
                        }}
                      />
                    ))
                  : (() => {
                      const supervisor = pg?.committee?.supervisor;
                      const member = pg?.committee?.member;
                      const committeeMembers = [supervisor, member].filter(
                        Boolean
                      );

                      if (committeeMembers.length === 0) {
                        return (
                          <Typography variant="body2" color="text.secondary">
                            لا يوجد أعضاء لجنة
                          </Typography>
                        );
                      }

                      return committeeMembers.map((person, idx) => (
                        <Tooltip key={idx} title={person?.name || "-"} arrow>
                          <Box
                            component="img"
                            src={person?.image || profileImg}
                            alt={person?.name || "-"}
                            onError={(e) => {
                              e.currentTarget.src = profileImg;
                            }}
                            sx={{
                              height: "90%",
                              width: "15%",
                              borderRadius: "8px",
                              objectFit: "cover",
                              border: "none",
                            }}
                          />
                        </Tooltip>
                      ));
                    })()}
              </Box>

              <Typography variant="h5" sx={{ mr: "13px" }}>
                الطلاب التي حرمت من العلامة :
              </Typography>

              {/* الطلاب المستبعدين */}
              <Box
                sx={{
                  width: "96%",
                  height: "20%",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  mr: "13px",
                }}
              >
                {isLoading ? (
                  Array.from({ length: 2 }).map((_, idx) => (
                    <Box
                      key={`sk-e-${idx}`}
                      sx={{
                        height: "90%",
                        width: "11%",
                        borderRadius: "8px",
                        bgcolor: theme.palette.action.hover,
                      }}
                    />
                  ))
                ) : pg?.excluded?.length ? (
                  pg.excluded.map((s, idx) => (
                    <Tooltip key={idx} title={s.name} arrow>
                      <Box
                        component="img"
                        src={s.image}
                        alt={s.name}
                        onError={(e) => {
                          e.currentTarget.src = profileImg;
                        }}
                        sx={{
                          height: "90%",
                          width: "11%",
                          borderRadius: "8px",
                          objectFit: "cover",
                          border: "none",
                        }}
                      />
                    </Tooltip>
                  ))
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mr: "13px" }}
                  >
                    لا يوجد طلاب مستبعدين
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
