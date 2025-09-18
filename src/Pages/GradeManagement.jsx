import {
  Box,
  Button,
  FormControl,
  MenuItem,
  Select,
  Typography,
  Avatar,
  Chip,
  Stack,
  Tooltip,
  IconButton,
  useTheme,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import FormInput from "../components/common/FormInput";
import profileImg from "../Assets/profile.png";
import CustomTable from "../components/pagecomponent/CustomTable";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useNavigate } from "react-router-dom";

export default function GradeManagement() {
  const theme = useTheme();

  // ====== API ======
  const { data, isLoading, isError } = useQuery({
    queryKey: ["gradeManagement"],
    queryFn: async () => {
      const res = await Axios.get("gradeManagement/showGrades");
      return res.data;
    },
  });

  const years = useMemo(() => {
    if (!data || typeof data !== "object") return [];
    return Object.keys(data)
      .filter((k) => /^\d{4}$/.test(k))
      .sort((a, b) => Number(b) - Number(a));
  }, [data]);

  const [selectedYear, setSelectedYear] = useState(null);

  useEffect(() => {
    if (selectedYear != null || years.length === 0) return;
    const currentYear = String(new Date().getFullYear());
    setSelectedYear(years.includes(currentYear) ? currentYear : years[0]);
  }, [years, selectedYear]);

  const effectiveYear = selectedYear ?? (years.length ? years[0] : null);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");

  const fmtDate = (iso) => {
    if (!iso) return "--";
    const [y, m, d] = String(iso).split("-");
    if (!y || !m || !d) return String(iso);
    return `${d}\\${m}\\${y}`;
  };

  const tableRows = useMemo(() => {
    if (!data || !effectiveYear) return [];
    const list = Array.isArray(data[effectiveYear]) ? data[effectiveYear] : [];

    let filtered = list.filter((r) =>
      (r?.group_name || "").toLowerCase().includes(query.toLowerCase())
    );

    if (sort === "name") {
      filtered = filtered.sort((a, b) =>
        (a.group_name || "").localeCompare(b.group_name || "", "ar")
      );
    } else if (sort === "grade") {
      filtered = filtered.sort((a, b) => {
        const ga = Number(String(a.grade || "0/0").split("/")[1] || 0);
        const gb = Number(String(b.grade || "0/0").split("/")[1] || 0);
        return gb - ga;
      });
    }

    return filtered.map((r) => ({
      id: r.id,
      group_name: r.group_name,
      idea_name: r.idea_name || "-",
      committee: Array.isArray(r.committee) ? r.committee : [],
      grade: r.grade || "-",
      is_edited: r.is_edited,
      previous_grade: r.previous_grade,
      interview_date: r.interview_date ? fmtDate(r.interview_date) : "--",
      group_id: r.group_id,
    }));
  }, [data, effectiveYear, query, sort]);

  const columns = [
    { id: "id", label: "id", width: 70 },
    { id: "group_name", label: "اسم الغروب", width: 220 },
    { id: "idea_name", label: "فكرة المشروع", width: 280 },
    { id: "committee", label: "اللجنة", width: 180 },
    { id: "grade", label: "العلامة", width: 110 },
    { id: "is_edited", label: "التعديل", width: 160 },
    { id: "interview_date", label: "تاريخ المقابلة", width: 150 },
    { id: "actions", label: "العملية", width: 180 },
  ];

  const [downloading, setDownloading] = useState(false);
  const handleDownload = async (id) => {
    try {
      setDownloading(true);
      const res = await Axios.get(`gradeManagement/downloadGrades`, {
        responseType: "blob",
        validateStatus: () => true,
      });

      const contentType = res.headers?.["content-type"] || "";
      const isPdf = contentType.includes("application/pdf");
      const isOk = res.status >= 200 && res.status < 300;

      if (isOk && isPdf) {
        let filename = "Grades.pdf";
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
  const nav = useNavigate();
  return (
    <Box
      sx={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* عنوان الصفحة */}
      <Box
        sx={{
          width: "100%",
          height: "15%",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Typography
          variant="h3"
          sx={{
            color: theme.palette.GradeManagement?.texititle || "#fff",
            bgcolor: theme.palette.GradeManagement?.title || "#333",
            p: "3px 12px",
            borderRadius: "12px",
            mr: "20px",
          }}
        >
          جدول العلامات
        </Typography>
      </Box>

      {/* أدوات أعلى الجدول */}
      <Box
        sx={{
          width: "100%",
          height: "10%",
          display: "flex",
          justifyContent: "space-between",

          px: 2,
        }}
      >
        <FormInput
          placeholder="البحث عن غروب"
          containerStyle={{ width: "30%", mr: "20px" }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <FormControl sx={{ width: 200 }}>
            <Select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              displayEmpty
              sx={{
                height: "40px",
                bgcolor: theme.palette.usermangment?.select || "#eee",
              }}
              renderValue={(selected) =>
                selected
                  ? selected === "name"
                    ? "بالاسم"
                    : "بالعلامة"
                  : "ترتيب حسب"
              }
            >
              <MenuItem value="name">بالاسم</MenuItem>
              <MenuItem value="grade">بالعلامة</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            sx={{
              fontSize: { xs: "12px", sm: "14px", md: "18px" },
              width: 200,
              bgcolor: theme.palette.projectmangment?.label || "#1976d2",
              borderRadius: "9px",
              height: "40px",
            }}
            startIcon={
              <FileDownloadOutlinedIcon sx={{ ml: "7px", mr: "1px" }} />
            }
            onClick={() => {
              handleDownload();
            }}
            disabled={downloading}
          >
            {downloading ? "جارٍ توليد  ..." : "   توليد ملف العلامات "}
          </Button>
        </Box>
      </Box>

      {/* أزرار السنوات) */}
      <Box
        sx={{
          px: 2,
          pb: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          width: "30%",
        }}
      >
        {years.map((year) => {
          const active = year === effectiveYear;
          return (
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
                  color: active
                    ? theme.palette.home.titleminborder
                    : theme.palette.home.textminborder,
                  fontWeight: active ? "bold" : "normal",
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
                  bgcolor: active
                    ? theme.palette.home.titleminborder
                    : theme.palette.home.textminborder,
                  borderRadius: "2px",
                  transition: "background 0.2s",
                }}
              />
            </Box>
          );
        })}
      </Box>

      {/* الجدول */}
      <Box sx={{ width: "100%", height: "75%", px: 2, pb: 2 }}>
        <Box
          sx={{
            width: "100%",
            height: "100%",
            borderRadius: 2,
            p: 2,
            overflow: "auto",
          }}
        >
          <CustomTable
            columns={columns}
            rows={tableRows}
            cellStyle={{ textAlign: "center" }}
            renderCell={(columnId, row) => {
              if (columnId === "committee") {
                const members = Array.isArray(row.committee)
                  ? row.committee
                  : [];
                return (
                  <Stack direction="row" spacing={1} justifyContent="center">
                    {members.map((m, i) => (
                      <Tooltip key={i} title={m?.name || "-"} arrow>
                        <Avatar
                          src={m?.image || undefined}
                          alt={m?.name || ""}
                          imgProps={{
                            onError: (e) => {
                              e.currentTarget.src = profileImg;
                            },
                          }}
                          sx={{ width: 32, height: 32 }}
                        />
                      </Tooltip>
                    ))}
                  </Stack>
                );
              }

              if (columnId === "is_edited") {
                const edited = String(row.is_edited || "").includes("تم");
                return edited ? (
                  <Stack spacing={0.5} alignItems="center">
                    <Chip
                      label="تم التعديل"
                      size="small"
                      sx={{
                        bgcolor: "#FF5757",
                        color: "#fff",
                        fontWeight: 700,
                      }}
                    />
                    {row.previous_grade != null && (
                      <Typography sx={{ color: "#FF5757", fontWeight: 700 }}>
                        {row.previous_grade}
                      </Typography>
                    )}
                  </Stack>
                ) : (
                  <Chip
                    label="لم يتم التعديل"
                    size="small"
                    sx={{
                      bgcolor: theme.palette.success.main,
                      color: "#fff",
                      fontWeight: 700,
                    }}
                  />
                );
              }

              if (columnId === "actions") {
                return (
                  <Stack
                    direction="row"
                    spacing={1}
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Tooltip title="عرض" arrow>
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => {
                          nav("/groupdetails", {
                            state: { groupId: row.group_id },
                          });
                          /* nav(`/groups/${row.group_id}`) */
                        }}
                      >
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                );
              }

              return row[columnId];
            }}
          />

          {isLoading && (
            <Typography sx={{ mt: 2, textAlign: "center" }}>
              جارِ التحميل...
            </Typography>
          )}
          {isError && (
            <Typography color="error" sx={{ mt: 2, textAlign: "center" }}>
              حدث خطأ أثناء الجلب
            </Typography>
          )}
          {!isLoading && !isError && effectiveYear == null && (
            <Typography sx={{ mt: 2, textAlign: "center" }}>
              لا توجد سنوات
            </Typography>
          )}
          {/* {!isLoading &&
            !isError &&
            effectiveYear != null &&
            tableRows.length === 0 && (
              <Typography sx={{ mt: 2, textAlign: "center" }}>
                لا توجد بيانات
              </Typography>
            )} */}
        </Box>
      </Box>
    </Box>
  );
}
