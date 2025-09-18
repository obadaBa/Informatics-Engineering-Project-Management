import {
  Box,
  useTheme,
  Typography,
  Button,
  IconButton,
  Avatar,
  Stack,
} from "@mui/material";
import FormInput from "../components/common/FormInput";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { useEffect, useState } from "react";
import CustomTable from "../components/pagecomponent/CustomTable";
import DeleteIcon from "@mui/icons-material/Delete";
import { Axios } from "../Api/axios";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CREATEFORMINTERVIEW,
  CREATEFORMONE,
  CREATEFORMTWO,
  CREATEINTERVIEWCOMMITTEE,
  DELETEFAQS,
  DELETEFORMINTERVIEW,
  DELETEFORMONE,
  DELETEFORMTWO,
  DELETEINTERVIEWCOMMITTEE,
  GETFORMINTERVIEW,
  GETFORMONE,
  GETFORMTWO,
  NOTIFYCOMMITTEE,
  SHOWAVAILABLEDOCTORS,
  SHOWFAQS,
  SHOWINTERVIEWCOMMITTEE,
  UPDATEFORMINTERVIEW,
  UPDATEFORMONE,
  UPDATEFORMTWO,
} from "../Api/api";
import SkeletonTable from "../components/pagecomponent/SkeletonTable";
import InsertQuestion from "../Pub_up/InsertQuestion";
export default function ProjectMangment() {
  const [startDate, setStartDate] = useState("");
  const queryClient = useQueryClient();

  const theme = useTheme();

  const columns1 = [
    { id: "id", label: "رقم اللجنة" },
    { id: "name", label: "الاسم", width: "220px" },
    { id: "supervisor_name", label: "رئيس اللجنة" },
    { id: "actions", label: "العملية" },
  ];
  const columns2 = [
    { id: "السؤال", label: "السؤال" },
    { id: "الاجابة", label: "الاجابة" },
    { id: "actions", label: "العملية", width: "10%" },
  ];
  /*   const rows1 = [
    {
      id: 1,
      name: ["د. أحمد العلي", "د. ريم خليل"],
      name1: "محمد علي",
      avatars: [
        "https://i.pravatar.cc/300?img=1",
        "https://i.pravatar.cc/300?img=3",
      ],
    },
    {
      id: 2,
      name: ["د. ليلى حمدان"],
      name1: "محمد علي",
      avatars: ["https://i.pravatar.cc/300?img=5"],
    },
    {
      id: 3,
      name: ["د. سليم كنعان", "د. منى الحاج"],
      name1: "محمد علي",
      avatars: [
        "https://i.pravatar.cc/300?img=12",
        "https://i.pravatar.cc/300?img=14",
      ],
    },
  ]; */
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const res = await Axios.get("projectManagement/downloadFormDate", {
        responseType: "blob",
      });

      let filename = "form-dates.pdf";
      const dispo = res.headers?.["content-disposition"];
      if (dispo) {
        const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(dispo);
        if (m) filename = decodeURIComponent(m[1] || m[2]);
      }

      const blob = new Blob([res.data], {
        type: res.headers?.["content-type"] || "application/pdf",
      });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showSuccessToast("تم التنزيل بنجاح ");
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  // ==================== حالات الاستمارة 1 ====================

  const [endDate, setEndDate] = useState("");
  const [idForm1, setIdform1] = useState("");
  const [creat, setCreat] = useState(false);

  const { data: getFormOne = {}, isLoading: loadingFormOne } = useQuery({
    queryKey: ["getFormOne"],
    queryFn: async () => {
      const res = await Axios.get(GETFORMONE);
      return res.data; // { id, start_date, end_date, statusCode }
    },
  });

  useEffect(() => {
    if (getFormOne?.start_date) setStartDate(getFormOne.start_date);
    if (getFormOne?.end_date) setEndDate(getFormOne.end_date);
    if (getFormOne?.id) setIdform1(getFormOne.id);
  }, [getFormOne]);

  const { mutate: createFormOne } = useMutation({
    mutationKey: ["createFormOne"],
    mutationFn: async ({ start_date, end_date }) => {
      const formData = new FormData();
      formData.append("start_date", start_date);
      formData.append("end_date", end_date);
      const res = await Axios.post(CREATEFORMONE, formData);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تمت الإضافة بنجاح");
      queryClient.invalidateQueries({ queryKey: ["getFormOne"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  const { mutate: deleteFormOne } = useMutation({
    mutationKey: ["deleteFormOne"],
    mutationFn: async () => {
      const res = await Axios.delete(`${DELETEFORMONE}/${idForm1}`);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تم الحذف");
      setStartDate("");
      setEndDate("");
      queryClient.invalidateQueries({ queryKey: ["getFormOne"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  const { mutate: updateFormOne } = useMutation({
    mutationKey: ["updateFormOne"],
    mutationFn: async ({ start_date, end_date }) => {
      const formData = new FormData();
      formData.append("start_date", start_date);
      formData.append("end_date", end_date);
      const res = await Axios.post(`${UPDATEFORMONE}/${idForm1}`, formData);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تم التعديل");
      queryClient.invalidateQueries({ queryKey: ["getFormOne"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  function creatForm1(e) {
    e.preventDefault();
    if (!startDate || !endDate) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    createFormOne({ start_date: startDate, end_date: endDate });
  }
  function updateForm1(e) {
    e.preventDefault();
    if (!startDate || !endDate) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    updateFormOne({ start_date: startDate, end_date: endDate });
  }
  // ==================== حالات الاستمارة2 ====================

  const [startDate2, setStartDate2] = useState("");
  const [endDate2, setEndDate2] = useState("");
  const [idForm2, setIdform2] = useState("");
  const [creat2, setCreat2] = useState(false);

  const { data: getFormTwo = {}, isLoading: loadingFormTwo } = useQuery({
    queryKey: ["getFormTwo"],
    queryFn: async () => {
      const res = await Axios.get(GETFORMTWO);
      return res.data; // { id, start_date, end_date, statusCode }
    },
  });

  useEffect(() => {
    if (getFormTwo?.start_date) setStartDate2(getFormTwo.start_date);
    if (getFormTwo?.end_date) setEndDate2(getFormTwo.end_date);
    if (getFormTwo?.id) setIdform2(getFormTwo.id);
  }, [getFormTwo]);

  const { mutate: createFormTwo } = useMutation({
    mutationKey: ["createFormTwo"],
    mutationFn: async ({ start_date, end_date }) => {
      const formData = new FormData();
      formData.append("start_date", start_date);
      formData.append("end_date", end_date);
      const res = await Axios.post(CREATEFORMTWO, formData);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تمت إضافة الاستمارة 2");
      queryClient.invalidateQueries({ queryKey: ["getFormTwo"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  const { mutate: deleteFormTwo } = useMutation({
    mutationKey: ["deleteFormTwo"],
    mutationFn: async () => {
      const res = await Axios.delete(`${DELETEFORMTWO}/${idForm2}`);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تم حذف الاستمارة 2");
      setStartDate2("");
      setEndDate2("");
      queryClient.invalidateQueries({ queryKey: ["getFormTwo"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  const { mutate: updateFormTwo } = useMutation({
    mutationKey: ["updateFormTwo"],
    mutationFn: async ({ start_date, end_date }) => {
      const formData = new FormData();
      formData.append("start_date", start_date);
      formData.append("end_date", end_date);
      const res = await Axios.post(`${UPDATEFORMTWO}/${idForm2}`, formData);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body ?? "تم تعديل الاستمارة 2");
      queryClient.invalidateQueries({ queryKey: ["getFormTwo"] });
    },
    onError: (err) => {
      showErrorToast(
        err?.response?.data?.title + ": " + err?.response?.data?.body ??
          "حدث خطأ غير متوقع"
      );
    },
  });

  function creatForm2(e) {
    e.preventDefault();
    if (!startDate2 || !endDate2) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    createFormTwo({ start_date: startDate2, end_date: endDate2 });
  }
  function updateForm2(e) {
    e.preventDefault();
    if (!startDate2 || !endDate2) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    updateFormTwo({ start_date: startDate2, end_date: endDate2 });
  }

  /* ======= حالات مقابلة ========== */
  const [startInterview, setStartInterview] = useState("");
  const [endInterview, setEndInterview] = useState("");
  const [selectedDurations, setSelectedDurations] = useState([]);
  const [idInterview, setIdInterview] = useState("");

  const INTERVIEW_DAYS = [
    { label: "Sunday", short: "S" },
    { label: "Monday", short: "M" },
    { label: "Tuesday", short: "T" },
    { label: "Wednesday", short: "W" },
    { label: "Thursday", short: "Th" },
    { label: "Friday", short: "F" },
    { label: "Saturday", short: "Sa" },
  ];

  const toggleDay = (label) => {
    setSelectedDurations((prev) =>
      prev.includes(label) ? prev.filter((d) => d !== label) : [...prev, label]
    );
  };

  console.log(selectedDurations);

  const { data: getFormInterview = {}, isLoading: loadingInterview } = useQuery(
    {
      queryKey: ["getFormInterview"],
      queryFn: async () => {
        const res = await Axios.get(GETFORMINTERVIEW);
        return res.data;
      },
    }
  );

  useEffect(() => {
    if (getFormInterview?.start_date)
      setStartInterview(getFormInterview.start_date);
    if (getFormInterview?.end_date) setEndInterview(getFormInterview.end_date);
    if (Array.isArray(getFormInterview?.days))
      setSelectedDurations(getFormInterview.days);
    if (getFormInterview?.id) setIdInterview(getFormInterview.id);
  }, [getFormInterview]);

  const { mutate: createFormInterview, isLoading: creatingInterview } =
    useMutation({
      mutationKey: ["createFormInterview"],
      mutationFn: async ({ start_date, end_date, days }) => {
        const formData = new FormData();
        formData.append("start_date", start_date);
        formData.append("end_date", end_date);

        // مصفوفة days[] حقيقية
        days.forEach((d) => formData.append("days[]", d));

        const res = await Axios.post(CREATEFORMINTERVIEW, formData);
        return res.data;
      },
      onSuccess: (data) => {
        showSuccessToast(data?.body ?? "تم حفظ مواعيد المقابلات");
        queryClient.invalidateQueries({ queryKey: ["getFormInterview"] });
      },
      onError: (err) => {
        showErrorToast(
          err?.response?.data?.title + ": " + err?.response?.data?.body ??
            "حدث خطأ غير متوقع"
        );
      },
    });
  const { mutate: deleteFormInterview, isLoading: deletingInterview } =
    useMutation({
      mutationKey: ["deleteFormInterview"],
      mutationFn: async () => {
        if (!idInterview) throw new Error("لا يوجد عنصر محدد للحذف");
        const res = await Axios.delete(`${DELETEFORMINTERVIEW}/${idInterview}`);
        return res.data;
      },
      onSuccess: (data) => {
        showSuccessToast(data?.body ?? "تم حذف مواعيد المقابلات");
        // فضّي الحقول محليًا
        setStartInterview("");
        setEndInterview("");
        setSelectedDurations([]);
        setIdInterview("");
        // حدّث الكاش
        queryClient.invalidateQueries({ queryKey: ["getFormInterview"] });
      },
      onError: (err) => {
        showErrorToast(
          err?.response?.data?.title + ": " + err?.response?.data?.body ??
            "حدث خطأ غير متوقع"
        );
      },
    });
  const { mutate: updateFormInterview, isLoading: updatingInterview } =
    useMutation({
      mutationKey: ["updateFormInterview"],
      mutationFn: async ({ start_date, end_date, days }) => {
        if (!idInterview) throw new Error("لا يوجد عنصر محدد للتعديل");
        const formData = new FormData();
        formData.append("start_date", start_date);
        formData.append("end_date", end_date);
        // بنفس الأسلوب كمصفوفة:
        days.forEach((d) => formData.append("days[]", d));

        const res = await Axios.post(
          `${UPDATEFORMINTERVIEW}/${idInterview}`,
          formData
        );
        return res.data;
      },
      onSuccess: (data) => {
        showSuccessToast(data.body ?? "تم تعديل مواعيد المقابلات");
        queryClient.invalidateQueries({ queryKey: ["getFormInterview"] });
      },
      onError: (err) => {
        showErrorToast(
          err?.response?.data?.title + ": " + err?.response?.data?.body ??
            "حدث خطأ غير متوقع"
        );
      },
    });

  const isSubmittingInterview =
    creatingInterview || updatingInterview || deletingInterview;

  function handleSaveInterview() {
    if (!startInterview || !endInterview) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    if (!selectedDurations.length) {
      showErrorToast("يرجى اختيار يوم واحد على الأقل");
      return;
    }
    createFormInterview({
      start_date: startInterview,
      end_date: endInterview,
      days: selectedDurations,
    });
  }

  function handleUpdateInterview() {
    if (!startInterview || !endInterview) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }
    if (!selectedDurations.length) {
      showErrorToast("يرجى اختيار يوم واحد على الأقل");
      return;
    }
    updateFormInterview({
      start_date: startInterview,
      end_date: endInterview,
      days: selectedDurations,
    });
  }

  function handleDeleteInterview() {
    if (!idInterview) return;
    deleteFormInterview();
  }
  /* ////////// لجان المقابلة ////////////////*/
  const [firstDoctorId, setFirstDoctorId] = useState("");
  const [secondDoctorId, setSecondDoctorId] = useState("");
  const [supervisorId, setSupervisorId] = useState("");
  const [downloadingCommittee, setDownloadingCommittee] = useState(false);

  const { data: showAvailableDoctors } = useQuery({
    queryKey: ["showAvailableDoctors"],
    queryFn: async () => {
      const res = await Axios.get(SHOWAVAILABLEDOCTORS);
      return res.data;
    },
  });
  const makeOptions = (doctors = [], excludeIds = [], includeId = null) => {
    const excl = new Set(excludeIds.filter((id) => id !== includeId));
    const base = doctors.filter((d) => !excl.has(d.id));

    if (
      includeId != null &&
      !base.some((d) => d.id === includeId) &&
      doctors.some((d) => d.id === includeId)
    ) {
      base.push(doctors.find((d) => d.id === includeId));
    }

    return base.map((d) => ({ value: d.id, label: d.name }));
  };

  const doctors = showAvailableDoctors ?? [];

  const optionsFirst = makeOptions(
    doctors,
    [secondDoctorId, supervisorId],
    firstDoctorId
  );

  const optionsSecond = makeOptions(
    doctors,
    [firstDoctorId, supervisorId],
    secondDoctorId
  );

  const optionsSupervisor = [firstDoctorId, secondDoctorId]
    .filter((id) => id !== "" && id != null)
    .map((id) => {
      const d = doctors.find((x) => x.id === id);
      return d ? { value: d.id, label: d.name } : null;
    })
    .filter(Boolean);

  const loadingDoctors = !showAvailableDoctors;

  const { mutate: createInterviewCommittee } = useMutation({
    mutationKey: ["createInterviewCommittee"],
    mutationFn: async ({ doctor_1_id, doctor_2_id, supervisor_id }) => {
      const formData = new FormData();
      formData.append("doctor1_id", Number(doctor_1_id));
      formData.append("doctor2_id", Number(doctor_2_id));
      formData.append("supervisor_id", Number(supervisor_id));
      const res = await Axios.post(CREATEINTERVIEWCOMMITTEE, formData);
      /* for (const [k, v] of formData.entries()) {
        console.log("FD:", k, v);
      } */
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data?.body ?? "تم تحديد اللجنة بنجاح");
      queryClient.invalidateQueries({ queryKey: ["showInterviewCommittee"] });
    },
    onError: (err) => {
      const msg = err?.response?.data?.title || err?.message || "خطأ";
      const body = err?.response?.data?.body || "";
      showErrorToast(`${msg}: ${body}`);
    },
  });

  function handleCreatInterview(e) {
    e.preventDefault();

    if (!firstDoctorId || !secondDoctorId || !supervisorId) {
      showErrorToast("جميع الحقول مطلوبة");
      return;
    }

    // معرّفات صحيحة
    if (
      [firstDoctorId, secondDoctorId, supervisorId].some(
        (id) => Number(id) <= 0
      )
    ) {
      showErrorToast("قيمة المعرّف غير صالحة");
      return;
    }

    // المشرف لازم يكون أحد الاثنين المختارين
    const allowed = new Set([firstDoctorId, secondDoctorId]);
    if (!allowed.has(supervisorId)) {
      showErrorToast("المشرف لازم يكون أحد الدكتورين المختارين");
      return;
    }

    // ما عاد ممنوع التكرار بين الثلاثة، لأن المشرف لازم يطابق واحد منهم
    createInterviewCommittee({
      doctor_1_id: firstDoctorId,
      doctor_2_id: secondDoctorId,
      supervisor_id: supervisorId,
    });
  }
  const { data: showInterviewCommittee = [], isLoading: isLoadingCommittees } =
    useQuery({
      queryKey: ["showInterviewCommittee"],
      queryFn: async () => {
        const res = await Axios.get(SHOWINTERVIEWCOMMITTEE);
        return res.data;
      },
    });

  const interviewRow = showInterviewCommittee.map((interview) => ({
    id: interview.id,
    name: [interview.first_doctor, interview.second_doctor],
    avatars: [interview.profileImage_One, interview.profileImage_two],
    supervisor_name: interview.supervisor_name,
  }));

  const { mutate: deleteInterviewCommittee, isLoading: deletingCommittee } =
    useMutation({
      mutationKey: ["deleteInterviewCommittee"],
      mutationFn: async (committeeId) => {
        if (!committeeId) throw new Error("لا يوجد لجنة محددة للحذف");
        const res = await Axios.delete(
          `${DELETEINTERVIEWCOMMITTEE}/${committeeId}`
        );
        return res.data;
      },
      onSuccess: (data) => {
        showSuccessToast(data?.body ?? "تم حذف اللجنة");
        queryClient.invalidateQueries({ queryKey: ["showInterviewCommittee"] });
      },
      onError: (err) => {
        const msg = err?.response?.data?.title || err?.message || "خطأ";
        const body = err?.response?.data?.body || "";
        showErrorToast(`${msg}: ${body}`);
      },
    });

  const { mutate: notifyCommittee, isLoading: notifying } = useMutation({
    mutationKey: ["notifyCommittee"],
    mutationFn: async () => {
      const res = await Axios.get(NOTIFYCOMMITTEE);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data.body);
    },
    onError: (err) => {
      const title = err?.response?.data?.title || "فشل الإرسال";
      const body =
        err?.response?.data?.body || err?.message || "حدث خطأ غير متوقع";
      showErrorToast(title + body);
    },
  });

  const handleDownloadCommittee = async () => {
    try {
      setDownloadingCommittee(true);
      const res = await Axios.get("projectManagement/downloadCommittee", {
        responseType: "blob",
      });

      let filename = "committee-announcement.pdf";
      const dispo = res.headers?.["content-disposition"];
      if (dispo) {
        const m = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(dispo);
        if (m) filename = decodeURIComponent(m[1] || m[2]);
      }

      const blob = new Blob([res.data], {
        type: res.headers?.["content-type"] || "application/pdf",
      });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      showSuccessToast("تم توليد وإ تنزيل إعلان اللجان بنجاح");
    } catch (e) {
      console.error(e);
      showErrorToast("تعذر توليد إعلان اللجان");
    } finally {
      setDownloadingCommittee(false);
    }
  };

  /* / //////////// الاسالة الشائعة / //////////////////// */
  const [openPub, setOpenPub] = useState(false);
  const {
    data: faqsData = [],
    isLoading: loadingFaqs,
    isError: errorFaqs,
  } = useQuery({
    queryKey: ["showFAQs"],
    queryFn: async () => {
      const res = await Axios.get(SHOWFAQS);
      return Array.isArray(res.data) ? res.data : [];
    },
  });
  const faqRows = faqsData.map((item) => ({
    id: item.id,
    السؤال: item.question,
    الاجابة: item.answer,
  }));

  const { mutate: deletequestion, isLoading: deletingquestion } = useMutation({
    mutationKey: ["deleteFAQs"],
    mutationFn: async (questionId) => {
      if (!questionId) throw new Error("لا يوجد سؤال محدد للحذف");
      const res = await Axios.delete(`${DELETEFAQS}/${questionId}`);
      return res.data;
    },
    onSuccess: (data) => {
      showSuccessToast(data?.body ?? "تم حذف السؤال");
      queryClient.invalidateQueries({ queryKey: ["showFAQs"] });
    },
    onError: (err) => {
      const msg = err?.response?.data?.title || err?.message || "خطأ";
      const body = err?.response?.data?.body || "";
      showErrorToast(`${msg}: ${body}`);
    },
  });

  return (
    <>
      {openPub && <InsertQuestion setOpenPub={setOpenPub} />}
      <Box
        component="main"
        sx={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          //  bgcolor: "red",
          overflow: "auto",
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {/* القسم الاول  */}
        <Box
          component="section"
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "50%",
            //    bgcolor: "green",
            flexShrink: 0,
          }}
        >
          {/* عنوان القسم الاول  */}
          <Box
            sx={{
              display: "flex",
              width: "100",
              height: "20%",
              //   bgcolor: "greenyellow",
              alignItems: "center",
              gap: "19px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "50px",
                width: "50px",
                borderRadius: "50%",
                bgcolor: theme.palette.projectmangment.sectionnumber,
                mr: "20px",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.projectmangment.textnumber }}
              >
                1
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                bgcolor: theme.palette.projectmangment.sectiontitle,
                color: theme.palette.projectmangment.sectionnumber,
                width: "250px",
                height: "65px",
                textAlign: "center",
                borderRadius: "18px",
              }}
            >
              أوقات الاستمارة
            </Typography>
          </Box>
          {/* حاوية البوردرات */}
          <Box
            sx={{
              width: "100%",
              height: "70%",
              //    bgcolor: "gold",
              display: "flex",
              alignItems: "center",
              gap: "20px",
            }}
          >
            {/* استمارة 1 */}
            <Box
              component="form"
              onSubmit={creat ? creatForm1 : updateForm1}
              sx={{
                height: "100%",
                width: "30%",
                mr: "90px",
                //  bgcolor: "blue",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography variant="h4"> استمارة 1</Typography>
              <Box
                sx={{
                  width: "100%",
                  height: "80%",
                  //  bgcolor: "yellow",
                  border: "3px solid",
                  borderRadius: "18px",
                  borderColor: theme.palette.projectmangment.border,
                  display: "flex",
                }}
              >
                {/* اول قسم من الاستمارة  */}
                <Box
                  sx={{
                    height: "100%",
                    width: "50%",
                    //    bgcolor: "orange",
                    display: "flex",
                    flexDirection: "column",
                    mr: "13px",
                  }}
                >
                  <FormInput
                    label=" تاريخ البدء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    type="date"
                    value={loadingFormOne ? "" : startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={loadingFormOne}
                  />

                  <FormInput
                    label=" تاريخ الانتهاء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    containerStyle={{ mt: "50px" }}
                    type="date"
                    value={loadingFormOne ? "" : endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    disabled={loadingFormOne}
                  />
                </Box>
                <Box
                  sx={{
                    width: "50%",
                    height: "100%",
                    //   bgcolor: "red",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "18px",
                  }}
                >
                  <Button
                    variant="contained"
                    onClick={() => {
                      deleteFormOne();
                    }}
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      mt: "10px",
                      bgcolor: theme.palette.projectmangment.red,
                    }}
                  >
                    حذف
                  </Button>
                  <Button
                    onClick={() => setCreat(false)}
                    variant="contained"
                    type="submit"
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      bgcolor: theme.palette.projectmangment.orange,
                    }}
                  >
                    تعديل
                  </Button>
                  <Button
                    onClick={() => {
                      setCreat(true);
                    }}
                    type={creat ? "submit" : undefined}
                    variant="contained"
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      bgcolor: theme.palette.projectmangment.blue,
                    }}
                  >
                    اضافة
                  </Button>
                </Box>
              </Box>
            </Box>
            {/* استمارة 2 */}
            <Box
              component="form"
              onSubmit={creat2 ? creatForm2 : updateForm2}
              sx={{
                height: "100%",
                width: "30%",

                //  bgcolor: "blue",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography variant="h4"> استمارة 2</Typography>
              <Box
                sx={{
                  width: "100%",
                  height: "80%",
                  //  bgcolor: "yellow",
                  border: "3px solid",
                  borderRadius: "18px",
                  borderColor: theme.palette.projectmangment.border,
                  display: "flex",
                }}
              >
                {/* اول قسم من الاستمارة  */}
                <Box
                  sx={{
                    height: "100%",
                    width: "50%",
                    //    bgcolor: "orange",
                    display: "flex",
                    flexDirection: "column",
                    mr: "13px",
                  }}
                >
                  <FormInput
                    label=" تاريخ البدء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    type="date"
                    value={loadingFormTwo ? "" : startDate2}
                    onChange={(e) => setStartDate2(e.target.value)}
                    disabled={loadingFormTwo}
                  />
                  <FormInput
                    label=" تاريخ الانتهاء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    containerStyle={{ mt: "50px" }}
                    type="date"
                    value={loadingFormTwo ? "" : endDate2}
                    onChange={(e) => setEndDate2(e.target.value)}
                    disabled={loadingFormTwo}
                  />
                </Box>
                <Box
                  sx={{
                    width: "50%",
                    height: "100%",
                    //   bgcolor: "red",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "18px",
                  }}
                >
                  <Button
                    variant="contained"
                    onClick={() => {
                      deleteFormTwo();
                    }}
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      mt: "10px",
                      bgcolor: theme.palette.projectmangment.red,
                    }}
                  >
                    حذف
                  </Button>
                  <Button
                    onClick={() => setCreat2(false)}
                    variant="contained"
                    type="submit"
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      bgcolor: theme.palette.projectmangment.orange,
                    }}
                  >
                    تعديل
                  </Button>
                  <Button
                    onClick={() => {
                      setCreat2(true);
                    }}
                    type={creat2 ? "submit" : undefined}
                    variant="contained"
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",
                      bgcolor: theme.palette.projectmangment.blue,
                    }}
                  >
                    اضافة
                  </Button>
                </Box>
              </Box>
            </Box>
            {/* مواعيد المقابلات  */}
            <Box
              sx={{
                height: "100%",
                width: "30%",

                //        bgcolor: "blue",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography variant="h4"> مواعيد المقابلات النهائية</Typography>
              <Box
                sx={{
                  width: "100%",
                  height: "80%",
                  // bgcolor: "yellow",
                  border: "3px solid",
                  borderRadius: "18px",
                  borderColor: theme.palette.projectmangment.border,
                  display: "flex",
                }}
              >
                {/* اول قسم من الاستمارة  */}
                <Box
                  sx={{
                    height: "100%",
                    width: "50%",
                    //    bgcolor: "orange",
                    display: "flex",
                    flexDirection: "column",
                    mr: "13px",
                  }}
                >
                  <FormInput
                    label=" تاريخ البدء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    type="date"
                    value={loadingInterview ? "" : startInterview}
                    onChange={(e) => setStartInterview(e.target.value)}
                    disabled={loadingInterview || isSubmittingInterview}
                  />
                  <FormInput
                    label=" تاريخ الانتهاء"
                    labelColor={theme.palette.neutral.dark}
                    placeholder="ادخل التاريخ........"
                    containerStyle={{ mt: "50px" }}
                    type="date"
                    value={loadingInterview ? "" : endInterview}
                    onChange={(e) => setEndInterview(e.target.value)}
                    disabled={loadingInterview || isSubmittingInterview}
                  />
                </Box>
                <Box
                  sx={{
                    width: "40%",
                    mr: "20px",
                    height: "100%",
                    //    bgcolor: "red",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "18px",
                  }}
                >
                  <Typography variant="h5" sx={{ width: "100%", height: "5%" }}>
                    الايام
                  </Typography>
                  <Box
                    sx={{
                      mt: "4px",
                      display: "flex",
                      width: "100%",
                      gap: "4px",
                      overflowX: "auto",
                      overflowY: "hidden",
                      "&::-webkit-scrollbar": {
                        display: "none",
                      },
                      msOverflowStyle: "none",
                      scrollbarWidth: "none",
                      flexWrap: "wrap",
                    }}
                  >
                    {INTERVIEW_DAYS.map(({ label, short }) => (
                      <Box
                        key={label}
                        component="button"
                        onClick={() => toggleDay(label)}
                        sx={{
                          flexShrink: 0,
                          height: "30px",
                          width: "35px",
                          borderRadius: "50%",
                          border: "2px solid",
                          borderColor: theme.palette.GenerateFinal.date,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: selectedDurations.includes(label)
                            ? theme.palette.GenerateFinal.day
                            : "transparent",
                          boxShadow:
                            selectedDurations.includes(label) &&
                            "inset 0px 2px 6px #00000029",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            bgcolor: selectedDurations.includes(label)
                              ? theme.palette.GenerateFinal.day
                              : "rgba(0,0,0,0.1)",
                          },
                        }}
                      >
                        <Typography
                          variant="p"
                          sx={{
                            color: selectedDurations.includes(label)
                              ? theme.palette.GenerateFinal.textday
                              : theme.palette.GenerateFinal.textdate,
                            textAlign: "center",
                          }}
                        >
                          {short}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleUpdateInterview}
                    disabled={updatingInterview}
                    sx={{
                      width: "100px",
                      fontSize: "23px",
                      height: "30px",
                      textAlign: "center",
                      ml: "20px",

                      bgcolor: theme.palette.projectmangment.orange,
                    }}
                  >
                    تعديل
                  </Button>
                  <Box sx={{ display: "flex" }}>
                    <Button
                      variant="contained"
                      onClick={handleSaveInterview}
                      disabled={loadingInterview || creatingInterview}
                      sx={{
                        width: "50px",
                        fontSize: "23px",
                        height: "30px",
                        textAlign: "center",
                        ml: "20px",
                        bgcolor: theme.palette.projectmangment.blue,
                      }}
                    >
                      {creatingInterview ? "جارٍ الاضافة..." : "اضافة"}
                    </Button>

                    <Button
                      variant="contained"
                      onClick={handleDeleteInterview}
                      disabled={deletingInterview || !idInterview}
                      sx={{
                        width: "50px",
                        fontSize: "23px",
                        height: "30px",
                        textAlign: "center",
                        ml: "20px",

                        bgcolor: theme.palette.projectmangment.red,
                      }}
                    >
                      حذف
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
          <Button
            variant="contained"
            onClick={handleDownload}
            disabled={downloading}
            sx={{
              fontSize: { xs: "12px", sm: "14px", md: "18px" },
              mr: "80%",
              mt: "5px",
              width: "180px",
              bgcolor: theme.palette.home.buttn,
              color: theme.palette.home.textbuttn,
              borderRadius: "9px",
              padding: "1px",
              pl: "9px",
              overflow: "hidden",
              opacity: downloading ? 0.85 : 1,
            }}
            startIcon={
              <FileDownloadOutlinedIcon sx={{ ml: "7px", mr: "1px" }} />
            }
          >
            {downloading ? "جارٍ التوليد..." : "توليد اعلان المواعيد"}
          </Button>
        </Box>
        {/* القسم الثاني  */}
        <Box
          component="section"
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "50%",
            //  bgcolor: "pink",
            flexShrink: 0,
          }}
        >
          {/* عنوان القسم الثاني  */}
          <Box
            sx={{
              display: "flex",
              width: "100",
              height: "20%",
              //    bgcolor: "greenyellow",
              alignItems: "center",
              gap: "19px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "50px",
                width: "50px",
                borderRadius: "50%",
                bgcolor: theme.palette.projectmangment.sectionnumber,
                mr: "20px",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.projectmangment.textnumber }}
              >
                2
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                bgcolor: theme.palette.projectmangment.sectiontitle,
                color: theme.palette.projectmangment.sectionnumber,
                width: "250px",
                height: "65px",
                textAlign: "center",
                borderRadius: "18px",
              }}
            >
              لجان المقابلة
            </Typography>
          </Box>
          {/* المحتوى تبع القسم الثاني  */}
          <Box
            sx={{
              width: "100%",
              height: "80%",
              display: "flex",
              //  bgcolor: "royalblue",
            }}
          >
            {/* قسم الفورم  */}
            <Box
              sx={{
                height: "100%",
                width: "36%",
                display: "flex",
                flexDirection: "column",
                //   bgcolor: "tan",
                overflow: "hidden",
              }}
            >
              <Typography variant="h4" sx={{ mr: "90px" }}>
                تعين اللجنة
              </Typography>
              <Box
                sx={{
                  width: "60%",
                  height: "2px",
                  mr: "90px",
                  bgcolor: theme.palette.projectmangment.line,
                }}
              />
              {/* فورم اللجنة  */}
              <Box
                component="form"
                onSubmit={handleCreatInterview}
                sx={{
                  width: "100%",
                  height: "90%",
                  // bgcolor: "teal",
                  display: "flex",
                  flexDirection: "column",
                  gap: "49px",
                  overflowY: "auto",
                  overflowX: "hidden",
                  "&::-webkit-scrollbar": {
                    display: "none",
                  },
                  msOverflowStyle: "none",
                  scrollbarWidth: "none",
                }}
              >
                <FormInput
                  label="الدكتور الاول"
                  labelColor={theme.palette.projectmangment.label}
                  placeholder=" ادخل اسم الدكتور الاول..."
                  containerStyle={{ width: "70%", mr: "80px" }}
                  type="select"
                  options={optionsFirst}
                  value={firstDoctorId}
                  onChange={(e) => setFirstDoctorId(Number(e.target.value))}
                  disabled={loadingDoctors}
                />
                <FormInput
                  label="الدكتور الثاني"
                  labelColor={theme.palette.projectmangment.label}
                  placeholder=" ادخل اسم الدكتور الثاني ..."
                  containerStyle={{ width: "70%", mr: "80px" }}
                  options={optionsSecond}
                  type="select"
                  value={secondDoctorId}
                  onChange={(e) => setSecondDoctorId(Number(e.target.value))}
                  disabled={loadingDoctors}
                />
                <FormInput
                  label="مشرف اللجنة"
                  labelColor={theme.palette.projectmangment.label}
                  placeholder="ادخل اسم الدكتور المشرف "
                  containerStyle={{ width: "70%", mr: "80px" }}
                  type="select"
                  options={optionsSupervisor}
                  value={supervisorId}
                  onChange={(e) => setSupervisorId(Number(e.target.value))}
                  disabled={loadingDoctors}
                />
                <Button
                  type="submit"
                  variant="contained"
                  sx={{
                    width: "120px",
                    height: "30px",
                    mt: "10px",
                    mr: "90px",
                    fontSize: "22px",
                    bgcolor: theme.palette.projectmangment.label,
                  }}
                >
                  حفظ
                </Button>
              </Box>
            </Box>
            {/* قسم اللجنات  */}
            <Box
              sx={{
                width: "64%",
                height: "100%",
                //     bgcolor: "orangered",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "20%",
                  //    bgcolor: "yellow",
                  display: "flex",
                  alignItems: "center",
                  gap: "30px",
                }}
              >
                <Button
                  onClick={handleDownloadCommittee}
                  disabled={downloadingCommittee}
                  variant="outlined"
                  sx={{
                    fontSize: {
                      xs: "12px",
                      sm: "14px",
                      md: "18px",
                    },
                    mr: "50%",
                    mt: "5px",
                    width: "180px",

                    color: theme.palette.projectmangment.label,
                    borderColor: theme.palette.projectmangment.label,
                    borderRadius: "9px",
                    padding: "1px",
                    pl: "9px",
                    overflow: "hidden",
                  }}
                  startIcon={
                    <FileDownloadOutlinedIcon sx={{ ml: "7px", mr: "1px" }} />
                  }
                >
                  {downloadingCommittee
                    ? "جارٍ توليد إعلان اللجان..."
                    : "توليد إعلان اللجان"}
                </Button>
                <Button
                  variant="contained"
                  onClick={() => notifyCommittee()}
                  disabled={notifying}
                  sx={{
                    fontSize: {
                      xs: "12px",
                      sm: "14px",
                      md: "18px",
                    },

                    mt: "5px",
                    width: "180px",
                    bgcolor: theme.palette.projectmangment.label,

                    borderRadius: "9px",
                    padding: "1px",
                    pl: "9px",
                    overflow: "hidden",
                  }}
                  startIcon={
                    <NotificationsActiveIcon sx={{ ml: "7px", mr: "1px" }} />
                  }
                >
                  {notifying ? "جارٍ الإرسال..." : "ارسال تنبيهات للدكاترة"}
                </Button>
              </Box>
              <Box
                sx={{
                  width: "100%",
                  height: "80%",
                  //  bgcolor: "cyan",
                  overflow: "auto",
                  "&::-webkit-scrollbar": { display: "none" },
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                {isLoadingCommittees ? (
                  <SkeletonTable columns={columns1} rowCount={6} />
                ) : (
                  <CustomTable
                    columns={columns1}
                    rows={interviewRow}
                    renderCell={(columnId, row) => {
                      if (columnId === "name") {
                        return (
                          <Box
                            sx={{
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Box
                              sx={{
                                maxHeight: "80px",
                                overflowY: "auto",
                                pr: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                "&::-webkit-scrollbar": { display: "none" },
                                scrollbarWidth: "none",
                                msOverflowStyle: "none",
                              }}
                            >
                              {row.name.map((n, i) => (
                                <Stack
                                  key={i}
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                  sx={{ mb: "4px" }}
                                  gap={1}
                                >
                                  <Avatar
                                    src={row.avatars[i]}
                                    sx={{ width: 28, height: 28 }}
                                  />
                                  <Typography fontSize="15px">{n}</Typography>
                                </Stack>
                              ))}
                            </Box>
                          </Box>
                        );
                      }

                      if (columnId === "actions") {
                        return (
                          <>
                            <IconButton
                              sx={{
                                bgcolor: theme.palette.projectmangment.red,
                                color: "#fff",
                                "&:hover": {
                                  bgcolor: theme.palette.projectmangment.red, // نفس اللون
                                },
                              }}
                              size="small"
                              onClick={() => {
                                if (window.confirm("متأكد من حذف اللجنة؟")) {
                                  deleteInterviewCommittee(row.id);
                                }
                              }}
                              disabled={deletingCommittee}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </>
                        );
                      }

                      return row[columnId];
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </Box>
        {/* القسم الثالث  */}
        <Box
          component="section"
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "50%",
            //  bgcolor: "pink",
            flexShrink: 0,
          }}
        >
          {/* عنوان القسم الثالث  */}
          <Box
            sx={{
              display: "flex",
              width: "100",
              height: "20%",
              //      bgcolor: "greenyellow",
              alignItems: "center",
              gap: "19px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "50px",
                width: "50px",
                borderRadius: "50%",
                bgcolor: theme.palette.projectmangment.sectionnumber,
                mr: "20px",
              }}
            >
              <Typography
                variant="h4"
                sx={{ color: theme.palette.projectmangment.textnumber }}
              >
                3
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                bgcolor: theme.palette.projectmangment.sectiontitle,
                color: theme.palette.projectmangment.sectionnumber,
                width: "250px",
                height: "58px",
                textAlign: "center",
                borderRadius: "18px",
              }}
            >
              الأسألة الشائعة
            </Typography>
          </Box>
          {/* المحتوى تبع القسم الثاني  */}
          <Box
            sx={{
              width: "100%",
              height: "80%",
              display: "flex",
              //   bgcolor: "royalblue",
            }}
          >
            {/* قسم اللجنات  */}
            <Box
              sx={{
                width: "100%",
                height: "100%",
                //    bgcolor: "orangered",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "20%",
                  //bgcolor: "yellow",
                  display: "flex",
                  alignItems: "center",
                  gap: "30px",
                }}
              >
                <Button
                  variant="contained"
                  onClick={() => setOpenPub(true)}
                  sx={{
                    fontSize: {
                      xs: "12px",
                      sm: "14px",
                      md: "18px",
                    },

                    mt: "5px",
                    width: "140px",
                    bgcolor: theme.palette.projectmangment.label,

                    borderRadius: "9px",
                    padding: "1px",
                    pl: "9px",
                    overflow: "hidden",
                    mr: "86%",
                  }}
                  startIcon={
                    <NotificationsActiveIcon sx={{ ml: "7px", mr: "1px" }} />
                  }
                >
                  اضافة سؤال
                </Button>
              </Box>
              <Box
                sx={{
                  width: "100%",
                  height: "80%",
                  // bgcolor: "cyan",
                  overflow: "auto",
                  "&::-webkit-scrollbar": { display: "none" },
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                {loadingFaqs ? (
                  <Typography sx={{ p: 2 }}>جارٍ التحميل...</Typography>
                ) : errorFaqs ? (
                  <Typography sx={{ p: 2, color: "error.main" }}>
                    تعذر جلب الأسئلة الشائعة
                  </Typography>
                ) : (
                  <CustomTable
                    columns={columns2}
                    rows={faqRows}
                    cellStyle={{
                      borderLeft: "1px solid #ccc",
                      "&:last-of-type": { borderLeft: "none" },
                    }}
                    renderCell={(columnId, row) => {
                      if (columnId === "name") {
                        return (
                          <Box
                            sx={{
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Box
                              sx={{
                                maxHeight: "80px",
                                overflowY: "auto",
                                pr: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                "&::-webkit-scrollbar": { display: "none" },
                                scrollbarWidth: "none",
                                msOverflowStyle: "none",
                              }}
                            >
                              {row.name.map((n, i) => (
                                <Stack
                                  key={i}
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                  sx={{ mb: "4px" }}
                                  gap={1}
                                >
                                  <Avatar
                                    src={row.avatars[i]}
                                    sx={{ width: 28, height: 28 }}
                                  />
                                  <Typography fontSize="15px">{n}</Typography>
                                </Stack>
                              ))}
                            </Box>
                          </Box>
                        );
                      }
                      if (columnId === "actions") {
                        return (
                          <>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => deletequestion(row.id)}
                              disabled={deletingquestion}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </>
                        );
                      }

                      return row[columnId];
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}
