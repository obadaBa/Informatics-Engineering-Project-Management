import {
  Box,
  Button,
  FormControl,
  Grid,
  MenuItem,
  Select,
  Typography,
  useTheme,
} from "@mui/material";
import FormInput from "../components/common/FormInput";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { ANNOUNCEMENT, FILES, IMAGES, LATEST } from "../Api/api";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import VerticalAlignBottomIcon from "@mui/icons-material/VerticalAlignBottom";
import img from "../Assets/pdfAdv.svg";
import img2 from "../Assets/photo-album-svgrepo-com.svg"

export default function ManageAds() {
  const theme = useTheme();

  const [adsName, setAdsName] = useState("");
  const [contentAds, setContentAds] = useState(null);
  const [target, setTarget] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("");
  const [selectType, setselectType] = useState("الأحدث");
  const [searchTerm, setSearchTerm] = useState("");

  const queryClient = useQueryClient();

const { mutate: addAnnouncement, isLoading: addLoding } = useMutation({
  mutationKey: ["announcement"],
  mutationFn: async ({ title, type, audience, attachment_path }) => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("type", type);
    formData.append("audience", audience);
    if (attachment_path) formData.append("attachment_path", attachment_path);

    const res = await Axios.post(ANNOUNCEMENT, formData);
    return res.data;
  },
  onSuccess: async (data) => {
    showSuccessToast(data.body);
    await queryClient.invalidateQueries({ queryKey: ["latest"] });

    // ✅ تفريغ الحقول بعد الحفظ
    setAdsName("");
    setContentAds(null);
    setTarget("");
    setType("");

    // ✅ مسح اختيار الملف من الـ input
    const fileInput = document.getElementById("myFile");
    if (fileInput) fileInput.value = "";
  },
  onError: (err) => {
    showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
  },
});


  function handleSubmit(e) {
    e.preventDefault();
    if (!adsName.trim() || !contentAds || !target.trim() || !type.trim()) {
      showErrorToast(" جميع الحقول مطلوبة");
      return;
    }
    addAnnouncement({
      title: adsName,
      type,
      audience: target,
      attachment_path: contentAds,
    });
  }

  const { data: latest = {} } = useQuery({
    queryKey: ["latest"],
    queryFn: async () => {
      const res = await Axios.get(LATEST);
      return res.data;
    },
  });
  const { data: files = {} } = useQuery({
    queryKey: ["files"],
    queryFn: async () => {
      const res = await Axios.get(FILES);
      return res.data;
    },
  });
  const { data: images = {} } = useQuery({
    queryKey: ["images"],
    queryFn: async () => {
      const res = await Axios.get(IMAGES);
      return res.data;
    },
  });

  const { mutate: deleteAds, isLoading: deleting } = useMutation({
    mutationKey: ["deleteAds"],
    mutationFn: async (adId) => {
      const res = await Axios.delete(`announcement/${adId}`);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body);
      await queryClient.invalidateQueries({ queryKey: ["latest"] });
      await queryClient.invalidateQueries({ queryKey: ["files"] });
      await queryClient.invalidateQueries({ queryKey: ["images"] });
    },
    onError: (err) => {
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  const currentList = useMemo(() => {
    if (selectType === "الأحدث") return latest.announcements || [];
    if (selectType === "ملفات") return files.files || [];
    if (selectType === "صور") return images.images || [];
    return [];
  }, [selectType, latest, files, images]);

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return currentList;
    return currentList.filter((ad) =>
      String(ad?.title || "")
        .toLowerCase()
        .includes(q)
    );
  }, [currentList, searchTerm]);

  const sortedList = useMemo(() => {
    const arr = [...filteredList];
    if (sort === "name") {
      arr.sort((a, b) =>
        String(a?.title || "").localeCompare(String(b?.title || ""), "ar", {
          sensitivity: "base",
        })
      );
    } else if (sort === "date") {
      arr.sort((a, b) => {
        const da = a?.created_at ? new Date(a.created_at).getTime() : 0;
        const db = b?.created_at ? new Date(b.created_at).getTime() : 0;
        return db - da; // أحدث أولاً
      });
    }
    return arr;
  }, [filteredList, sort]);

  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownload = async (ad) => {
    try {
      // لتعطيل زر العنصر نفسه فقط
      setDownloadingId(ad.id);

      // لو على تبويب "الأحدث" نستخدم مسار الـ API؛
      // غير هيك نستخدم الرابط المباشر.
      const useApi = selectType === "الأحدث" && ad.id;

      if (!useApi && ad.attachment_path) {
        // تنزيل عبر الرابط مباشرة مع اسم ملف
        const resp = await fetch(ad.attachment_path);
        if (!resp.ok) throw new Error("فشل تنزيل الملف");
        const blob = await resp.blob();

        // استنتاج اسم الملف من الرابط أو Content-Disposition
        const dispo = resp.headers.get("Content-Disposition") || "";
        let filename = "download";
        const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(dispo);
        if (m) {
          filename = decodeURIComponent(m[1] || m[2]);
        } else {
          // من آخر جزء بالرابط
          try {
            const url = new URL(ad.attachment_path, window.location.href);
            filename = url.pathname.split("/").pop() || filename;
          } catch {}
        }

        const urlObj = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = urlObj;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(urlObj);
        showSuccessToast("تم تنزيل الملف بنجاح");
        return;
      }

      // تنزيل عبر API للأحدث
      const res = await Axios.get(`announcement/${ad.id}/download`, {
        responseType: "blob",
        validateStatus: () => true,
      });

      const isOk = res.status >= 200 && res.status < 300;
      if (isOk) {
        // نزّل أي نوع ملف
        let filename = "announcement";
        const dispo = res.headers?.["content-disposition"];
        if (dispo) {
          const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(
            dispo
          );
          if (m) filename = decodeURIComponent(m[1] || m[2]);
        } else {
          // محاولة استنتاج الامتداد من الـ content-type
          const ct = (res.headers?.["content-type"] || "").split(";")[0];
          const extMap = {
            "application/pdf": "pdf",
            "image/png": "png",
            "image/jpeg": "jpg",
            "application/zip": "zip",
          };
          const ext = extMap[ct];
          if (ext) filename = `${filename}.${ext}`;
        }

        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showSuccessToast("تم تنزيل الملف بنجاح");
        return;
      }

      // محاولة قراءة رسالة الخطأ
      let text = "";
      try {
        text = await res.data.text();
      } catch {}
      let title = "تعذر تنزيل الملف";
      let body = text;
      try {
        const json = JSON.parse(text || "{}");
        title = json?.title || title;
        body = json?.body || body;
      } catch {}
      showErrorToast(`${title}${body ? " - " + body : ""}`);
    } catch (err) {
      showErrorToast(
        err?.response?.data?.title ||
          err?.message ||
          "حدث خطأ غير متوقع أثناء التنزيل"
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* القسم 1: رفع إعلان */}
      <Box
        component="section"
        sx={{
          height: "30%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            height: "30%",
            width: "100%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h4"
            sx={{
              color: theme.palette.ManageAds.title,
              bgcolor: theme.palette.ManageAds.bgtitle,
              mr: "22px",
              borderRadius: "10px",
              p: "1px 9px",
            }}
          >
            رفع اعلان
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            widows: "100%",
            height: "70%",
            display: "flex",
            justifyContent: "space-evenly",
          }}
        >
          <FormInput
            label="اسم الاعلان"
            containerStyle={{ width: "25%" }}
            placeholder=" ادخل الاسم الخاص بالاعلان"
            value={adsName}
            onChange={(e) => setAdsName(e.target.value)}
            labelColor={theme.palette.neutral.dark}
          />
          <FormInput
            type="file"
            containerStyle={{ width: "25%", height: "90%" }}
            id="myFile"
            label="محتوى الاعلان"
            inputProps={{ accept: "*/*" }}
            onChange={(e) => setContentAds(e.target.files?.[0])}
            labelColor={theme.palette.neutral.dark}
          />

          {/* التوجيه */}
          <Box
            sx={{
              height: "100%",
              width: "16%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Typography variant="h4">التوجيه</Typography>
            <Box
              sx={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                mt: "8px",
              }}
            >
              <Button
                onClick={() => setTarget("all")}
                sx={{
                  height: "30px",
                  border: "2px solid",
                  borderColor: theme.palette.GenerateFinal.date,
                  color:
                    target === "all"
                      ? theme.palette.ManageAds.title
                      : theme.palette.ManageAds.gray,
                  bgcolor:
                    target === "all"
                      ? theme.palette.GenerateFinal.day
                      : "transparent",
                  boxShadow: target === "all" && "inset 0px 2px 6px #00000029",
                  transition: "all 0.3s ease",
                  borderRadius: "14px",
                  width: "100px",
                }}
              >
                الكل
              </Button>
              <Button
                onClick={() => setTarget("professors")}
                sx={{
                  height: "30px",
                  border: "2px solid",
                  borderColor: theme.palette.GenerateFinal.date,
                  color:
                    target === "professors"
                      ? theme.palette.ManageAds.title
                      : theme.palette.ManageAds.gray,
                  bgcolor:
                    target === "professors"
                      ? theme.palette.GenerateFinal.day
                      : "transparent",
                  boxShadow:
                    target === "professors" && "inset 0px 2px 6px #00000029",
                  transition: "all 0.3s ease",
                  borderRadius: "14px",
                  width: "100px",
                }}
              >
                مشرفين
              </Button>
            </Box>
          </Box>

          <FormControl sx={{ width: "15%", mt: "49px" }}>
            <Select
              id="serchdoc"
              value={type}
              onChange={(e) => setType(e.target.value)}
              displayEmpty
              sx={{
                height: "35px",
                bgcolor: theme.palette.usermangment.select,
              }}
            >
              <MenuItem value="" disabled>
                اختر نوع الملف
              </MenuItem>
              <MenuItem value="file">ملف</MenuItem>
              <MenuItem value="image">صورة</MenuItem>
            </Select>
          </FormControl>

          <Button
            type="submit"
            sx={{
              bgcolor: theme.palette.ManageAds.title,
              color: theme.palette.neutral.light,
              height: "30px",
              width: "130px",
              mt: "50px",
              borderRadius: "12px",
              fontSize: "20px",
            }}
          >
            {addLoding ? "جارِ الحفظ" : "حفظ"}
          </Button>
        </Box>
      </Box>

      {/* القسم 2: عرض الإعلانات */}
      <Box
        sx={{
          width: "100%",
          height: "70%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            height: "10%",
            width: "100%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h4"
            sx={{
              color: theme.palette.ManageAds.title,
              bgcolor: theme.palette.ManageAds.bgtitle,
              mr: "22px",
              borderRadius: "10px",
              p: "1px 9px",
            }}
          >
            الاعلانات
          </Typography>
        </Box>

        {/* بحث + ترتيب */}
        <Box
          sx={{
            width: "100%",
            height: "20%",
            display: "flex",
            alignItems: "center",
            gap: "19px",
          }}
        >
          <FormInput
            placeholder="البحث عن اعلان"
            containerStyle={{ width: "40%", mr: "10px" }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FormControl sx={{ width: "20%", mt: "10px" }}>
            <Select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              displayEmpty
              sx={{
                height: "35px",
                bgcolor: theme.palette.usermangment.select,
              }}
              renderValue={(v) =>
                v === "name"
                  ? "ترتيب: الاسم (أ-ي)"
                  : v === "date"
                  ? "ترتيب: تاريخ النشر (الأحدث أولاً)"
                  : "ترتيب حسب"
              }
            >
              <MenuItem value="name">الاسم (أ-ي)</MenuItem>
              <MenuItem value="date">تاريخ النشر (الأحدث أولاً)</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* أزرار الفلترة */}
        <Box sx={{ height: "10%", width: "30%", display: "flex" }}>
          {["الأحدث", "ملفات", "صور"].map((typeName) => (
            <Box
              key={typeName}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
                mt: "4px",
              }}
              onClick={() => setselectType(typeName)}
            >
              <Typography
                sx={{
                  cursor: "pointer",
                  color:
                    selectType === typeName
                      ? theme.palette.home.titleminborder
                      : theme.palette.home.textminborder,
                  fontWeight: selectType === typeName ? "bold" : "normal",
                  fontSize: "1.25rem",
                  transition: "color 0.2s",
                  mb: 0.5,
                }}
              >
                {typeName}
              </Typography>
              <Box
                sx={{
                  width: "100%",
                  height: "2px",
                  bgcolor:
                    selectType === typeName
                      ? theme.palette.home.titleminborder
                      : theme.palette.home.textminborder,
                  borderRadius: "2px",
                  transition: "background 0.2s",
                }}
              />
            </Box>
          ))}
        </Box>

        {/* شبكة الإعلانات */}
        <Grid
          container
          columnSpacing={14}
          rowSpacing={2}
          sx={{
            width: "98%",
            height: "70%",
            p: "10px",
            overflow: "auto",
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            mr: "20px",
          }}
        >
          {sortedList.length === 0 ? (
            <Box sx={{ width: "100%", textAlign: "center", mt: 2 }}>
              <Typography>لا توجد نتائج</Typography>
            </Box>
          ) : (
            sortedList.map((ad) => (
              <Grid
                item
                xs={6}
                key={ad.id}
                sx={{
                  height: "45%",
                  width: "36%",
                  borderRadius: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: "4px solid",
                  borderBottomColor: theme.palette.ManageAds.line,
                }}
              >
                <Box
                  component="img"
                  src={ad.attachment_path || img}
                  alt={ad.title || "announcement"}
                  onError={(e) => {
                    e.currentTarget.src = ad.type ==="file" ? img :img2;
                  }}
                  sx={{
                    height: "65%",
                    width: "20%",
                    alignSelf: "center",
                    borderRadius: "18px",
                    objectFit: "cover",
                  }}
                />

                <Box sx={{ width: "78%" }}>
                  <Box
                    sx={{
                      width: "100%",
                      height: "40px",
                      display: "flex",
                      flexWrap: "nowrap",
                      overflow: "hidden",
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 1, mr: "9px" }}>
                      {ad.title}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      flexDirection: "column",
                      mr: "9px",
                    }}
                  >
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Typography sx={{ color: "gray", fontSize: "0.9rem" }}>
                        تاريخ النشر :
                      </Typography>
                      <Typography sx={{ color: "blue", fontSize: "0.9rem" }}>
                        {ad.created_at
                          ? new Date(ad.created_at).toLocaleDateString()
                          : "--"}
                      </Typography>
                    </Box>

                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Typography sx={{ color: "gray", fontSize: "0.9rem" }}>
                        نوع الاعلان :
                      </Typography>
                      <Typography sx={{ color: "blue", fontSize: "0.9rem" }}>
                        {ad.audience || "--"}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mt: 1,
                      justifyContent: "center",
                    }}
                  >
                    <Button
                      onClick={() => deleteAds(ad.id)}
                      variant="contained"
                      startIcon={
                        <HighlightOffIcon
                          sx={{ ml: "10px", p: 0, height: "18px" }}
                        />
                      }
                      sx={{
                        bgcolor: theme.palette.ManageAds.delete,
                        color: theme.palette.ManageAds.deleteText,
                        height: "25px",
                        width: "70px",
                        borderRadius: "20px",
                        p: 0,
                        pl: "5px",
                      }}
                    >
                      {deleting ? "جار الحذف" : "حذف"}
                    </Button>

                    <Button
                      startIcon={
                        <VerticalAlignBottomIcon
                          sx={{ ml: "1px", p: 0, height: 18 }}
                        />
                      }
                      variant="contained"
                      sx={{
                        bgcolor: theme.palette.ManageAds.download,
                        color: theme.palette.ManageAds.downloadText,
                        height: 25,
                        width: 90,
                        borderRadius: "20px",
                        p: 0,
                        pl: "5px",
                      }}
                      onClick={() => handleDownload(ad)}
                      disabled={downloadingId === ad.id}
                    >
                      {downloadingId === ad.id ? "جارٍ التنزيل..." : "تنزيل"}
                    </Button>
                  </Box>
                </Box>
              </Grid>
            ))
          )}
        </Grid>
      </Box>
    </Box>
  );
}
