import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import WifiProtectedSetupIcon from "@mui/icons-material/WifiProtectedSetup";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useState } from "react";
import FormInput from "../components/common/FormInput";
import CustomTable from "../components/pagecomponent/CustomTable";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import qqq from "../Assets/profile.png";
import {
  DELETEDOCTOR,
  EDITESTUDENT,
  INSERTDOCTORS,
  INSERTSTUDENTS,
  SEARCHDOCTORBYNAME,
  SEARCHSTUDENTBYNAME,
  SHOWDOCTORSWITHPROFILE,
} from "../Api/api";
import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import InsertDoctor from "../Pub_up/InsertDoctor";
import { showErrorToast, showSuccessToast } from "../Util/toastService";
import EdaitDoctor from "../Pub_up/EdaitDoctor";
import InsertStudent from "../Pub_up/InsertStudent";
import EdaitStudent from "../Pub_up/EdaitStudent";
export default function UserMangment() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredRows, setFilteredRows] = useState([]);
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const [studentFilteredRows, setStudentFilteredRows] = useState([]);
  const theme = useTheme();
  const [sorting, setSorting] = useState("");
  const handleChange = (event) => setSorting(event.target.value);
  const [studentSorting, setStudentSorting] = useState("");
  const [openPubDoc, setOpenPubDoc] = useState(false);
  const [openPubEdaitDoc, setOpenPubEdaitDoc] = useState(false);
  const [openPubStudent, setOpenPubStudent] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [doctorName, setDoctorName] = useState("");
  const [openPubEdaitStudent, setOpenPubEdaitStudent] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [openDeleteStudentDialog, setOpenDeleteStudentDialog] = useState(false);

  const handleStudentSortChange = (event) =>
    setStudentSorting(event.target.value);
  const queryClient = useQueryClient();
  const fixBrokenUrl = (url) => {
    if (!url) return qqq;
    if (url.startsWith("http://localhostdoctor_profile_image")) {
      return url.replace(
        "http://localhostdoctor_profile_image",
        "http://localhost/doctor_profile_image"
      );
    }
    return url.startsWith("http") ? url : `http://localhost/${url}`;
  };

  const { data: showDoctors = [], isLoading: isLoadingDoctors } = useQuery({
    queryKey: ["showDoctorsWithProfile"],
    queryFn: async () => {
      const res = await Axios.get(SHOWDOCTORSWITHPROFILE);
      return res.data;
    },
    select: (res) => res.data ?? [],
  });

  const { data: sortingDoctors = [], isLoading: isLoadingSortedDoctors } =
    useQuery({
      queryKey: ["sortingDoctors"],
      queryFn: async () => {
        if (!sorting) return [];
        const res = await Axios.get(
          `userManagement/sortDoctors?sort=${sorting}`
        );
        return res.data;
      },
      select: (res) => res.data ?? [],
      enabled: !!sorting,
    });

  const sortedRows = sorting
    ? sortingDoctors.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        avatar: fixBrokenUrl(doctor.profile_image),
        email: doctor.email,
        governorate: doctor.governorate,
        phone_number: doctor.phone_number,
        Registration_date: doctor.Registration_date ?? doctor.created_at,
      }))
    : showDoctors.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        avatar: fixBrokenUrl(doctor.profile_image),
        email: doctor.email,
        governorate: doctor.governorate,
        phone_number: doctor.phone_number,
        Registration_date: doctor.Registration_date ?? doctor.created_at,
      }));

  const columns1 = [
    { id: "id", label: "ID" },
    { id: "name", label: "الاسم" },
    { id: "email", label: "الايميل" },
    { id: "governorate", label: "مكان الاقامة" },
    { id: "phone_number", label: "رقم الهاتف" },
    { id: "Registration_date", label: "تاريخ التسجيل" },
    { id: "actions", label: "العملية" },
  ];

  const { mutate: searchDoctors, isLoading: isSearching } = useMutation({
    mutationFn: async (search) => {
      const res = await Axios.post(`${SEARCHDOCTORBYNAME}`, {
        search,
      });
      return res.data.data ?? [];
    },
    onSuccess: (data) => {
      const rows = data.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        governorate: doctor.governorate,
        phone_number: doctor.phone_number,
        Registration_date: doctor.created_at,
        avatar: fixBrokenUrl(doctor.profile_image),
      }));
      setFilteredRows(rows);
    },
  });

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchTerm.trim() !== "") {
        searchDoctors(searchTerm);
      } else {
        setFilteredRows([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, searchDoctors]);

  const { mutate: addDoctors, isLoading } = useMutation({
    mutationKey: ["insertDoctors"],
    mutationFn: async (file) => {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
      }
      const res = await Axios.post(`${INSERTDOCTORS}`, formData, {
        onUploadProgress: (e) => {
          const percent = Math.round((e.loaded * 100) / (e.total ?? 1));
          console.log("upload:", percent, "%");
        },
      });
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body ?? "تم الرفع بنجاح");
      setSearchTerm("");
      setFilteredRows([]);
      if (sorting) {
        queryClient.invalidateQueries({
          queryKey: ["sortingDoctors", sorting],
          refetchType: "active",
        });
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
      window.location.reload();
    },

    onError: (err) => {
      console.log(err);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  const handleFileChange = (event) => {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    const maxMB = 5;
    if (file.size > maxMB * 1024 * 1024) {
      showErrorToast(`الحجم الأقصى ${maxMB}MB`);
      input.value = "";
      return;
    }

    console.log("Selected file:", file.name, file.type, file.size);
    addDoctors(file);

    // نفرّغ الاختيار لحتى يقدر يختار نفس الملف مرّة تانية
    input.value = "";
  };

  const { mutate: deleteDoctor, isLoading: isDeleting } = useMutation({
    mutationKey: ["deleteDoctor"],
    mutationFn: async () => {
      const res = await Axios.delete(`${DELETEDOCTOR}/${doctorId}`);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body);
      setConfirmOpen(false);
      await queryClient.invalidateQueries({
        queryKey: ["showDoctorsWithProfile"],
      });
    },
    onError: (err) => {
      console.log(err);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  const isDoctorSearchingByTerm = searchTerm.trim() !== "";
  const usingSortedDoctors = !isDoctorSearchingByTerm && !!sorting;

  const loadingNormalDoctors =
    !isDoctorSearchingByTerm && !usingSortedDoctors && isLoadingDoctors;
  const loadingSortedDoctors = usingSortedDoctors && isLoadingSortedDoctors;

  // ملاحظة: isSearching هو تبع الميوتاشن للبحث عن المشرفين (موجود عندك)
  const showSkeletonDoctors =
    isSearching || loadingNormalDoctors || loadingSortedDoctors;

  const showNoDoctorResults =
    isDoctorSearchingByTerm && (filteredRows?.length ?? 0) === 0;

  ///////////////////////////قسم الباك اند تبع الطلاب ///////////////////////////////
  const columns2 = [
    { id: "id", label: " id" },
    { id: "university_number", label: "الرقم الجامعي" },
    { id: "name", label: "الاسم" },
    { id: "email", label: "الايميل" },
    { id: "student_status", label: " الوضع الدراسي" },
    { id: "phone_number", label: " رقم الهاتف" },
    { id: "student_speciality", label: " التخصص" },
    { id: "actions", label: "العملية" },
  ];

  const fetchStudents = async ({ pageParam = 1 }) => {
    if (typeof pageParam === "string" && pageParam.startsWith("http")) {
      const { data } = await Axios.get(pageParam);
      return data;
    }
    const { data } = await Axios.get(
      `userManagement/showStudentsWithProfile?page=${pageParam}`
    );
    return data;
  };
  const fetchSortedStudents = async ({ pageParam = 1 }) => {
    if (typeof pageParam === "string" && pageParam.startsWith("http")) {
      const { data } = await Axios.get(pageParam);
      return data;
    }
    const { data } = await Axios.get(
      `userManagement/sortStudents?sort=${encodeURIComponent(
        studentSorting
      )}&page=${pageParam}`
    );
    return data;
  };
  const {
    data: studentsPages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingStudents,
  } = useInfiniteQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage?.next_page_url || undefined,
    staleTime: 60 * 1000,
    enabled: studentSearchTerm.trim() === "" && !studentSorting,
  });

  const {
    data: sortedStudentsPages,
    fetchNextPage: fetchNextPageSorted,
    hasNextPage: hasNextPageSorted,
    isFetchingNextPage: isFetchingNextPageSorted,
    isLoading: isLoadingSortedStudents,
  } = useInfiniteQuery({
    queryKey: ["students-sorted", studentSorting],
    queryFn: fetchSortedStudents,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage?.next_page_url || undefined,
    staleTime: 60 * 1000,
    enabled: studentSearchTerm.trim() === "" && !!studentSorting,
  });

  const { mutate: searchStudents, isLoading: isStudentSearching } = useMutation(
    {
      mutationFn: async (search) => {
        const res = await Axios.post(`${SEARCHSTUDENTBYNAME}`, { search });

        return res.data.data ?? [];
      },
      onSuccess: (list) => {
        const rows = (list ?? []).map((s) => ({
          id: s.id,
          university_number: s.university_number ?? "-",
          name: s.name ?? "-",
          email: s.email ?? "-",
          student_status: s.student_status ?? "-",
          phone_number: s.phone_number ?? "-",
          student_speciality: s.student_speciality ?? "-",
        }));
        setStudentFilteredRows(rows);
      },
    }
  );
  useEffect(() => {
    const t = setTimeout(() => {
      if (studentSearchTerm.trim() !== "") {
        searchStudents(studentSearchTerm);
      } else {
        setStudentFilteredRows([]);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [studentSearchTerm, searchStudents]);

  const { mutate: addStudents, isLoading: isUploadingStudents } = useMutation({
    mutationKey: ["insertStudents"],
    mutationFn: async (file) => {
      const formData = new FormData();
      if (file) formData.append("file", file);

      const res = await Axios.post(`${INSERTSTUDENTS}`, formData, {
        onUploadProgress: (e) => {
          const percent = Math.round((e.loaded * 100) / (e.total ?? 1));
          console.log("upload students:", percent, "%");
        },
      });
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body ?? "تم رفع ملف الطلاب بنجاح");

      setStudentSearchTerm("");
      setStudentFilteredRows([]);

      await queryClient.invalidateQueries({ queryKey: ["students"] });
      await queryClient.invalidateQueries({ queryKey: ["students-sorted"] });

      await new Promise((resolve) => setTimeout(resolve, 2000));
      window.location.reload();
    },

    onError: (err) => {
      console.log(err);
      showErrorToast(
        err?.response?.data?.body ?? "حدث خطأ غير متوقع أثناء رفع الطلاب"
      );
    },
  });
  const handleStudentFileChange = (event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    const maxMB = 5;
    if (file.size > maxMB * 1024 * 1024) {
      showErrorToast(`الحجم الأقصى ${maxMB}MB`);
      input.value = "";
      return;
    }

    console.log("Selected students file:", file.name, file.type, file.size);
    addStudents(file);

    // نفرّغ الاختيار لحتى يقدر يختار نفس الملف مرّة تانية
    input.value = "";
  };

  const { mutate: deleteStudent } = useMutation({
    mutationKey: ["deleteStudent"],
    mutationFn: async () => {
      const res = await Axios.delete(`${EDITESTUDENT}/${studentId}`);
      return res.data;
    },
    onSuccess: async (data) => {
      showSuccessToast(data.body ?? "تم حذف الطالب بنجاح");
      await queryClient.invalidateQueries({
        queryKey: ["students"],
      });
      setOpenDeleteStudentDialog(false);
    },
    onError: (err) => {
      console.log(err);
      showErrorToast(err?.response?.data?.body ?? "حدث خطأ غير متوقع");
    },
  });

  const studentRows = (studentsPages?.pages ?? [])
    .flatMap((p) => p.data ?? [])
    .map((s) => ({
      id: s.id,
      university_number: s.university_number ?? "-",
      name: s.name ?? "-",
      email: s.email ?? "-",
      student_status: s.student_status ?? "-",
      phone_number: s.phone_number ?? "-",
      student_speciality: s.student_speciality ?? "-",
    }));

  const sortedStudentRows = (sortedStudentsPages?.pages ?? [])
    .flatMap((p) => p.data ?? [])
    .map((s) => ({
      id: s.id,
      university_number: s.university_number ?? "-",
      name: s.name ?? "-",
      email: s.email ?? "-",
      student_status: s.student_status ?? "-",
      phone_number: s.phone_number ?? "-",
      student_speciality: s.student_speciality ?? "-",
    }));
  const studentsTableRows =
    studentSearchTerm.trim() !== ""
      ? studentFilteredRows
      : studentSorting
      ? sortedStudentRows
      : studentRows;

  const isSearchingStudent = studentSearchTerm.trim() !== "";
  const usingSorted = !isSearchingStudent && !!studentSorting;
  const loadingNormal =
    !isSearchingStudent && !usingSorted && isLoadingStudents;
  const loadingSorted = usingSorted && isLoadingSortedStudents;
  const showSkeleton = isStudentSearching || loadingNormal || loadingSorted;

  const showNoResults = isSearchingStudent && studentsTableRows.length === 0;

  return (
    <>
      {openPubDoc && <InsertDoctor setOpenPubDoc={setOpenPubDoc} />}
      {openPubEdaitDoc && (
        <EdaitDoctor
          setOpenPubEdaitDoc={setOpenPubEdaitDoc}
          doctorId={doctorId}
        />
      )}
      {openPubStudent && (
        <InsertStudent setOpenPubStudent={setOpenPubStudent} />
      )}
      {openPubEdaitStudent && (
        <EdaitStudent
          setOpenPubEdaitStudent={setOpenPubEdaitStudent}
          studentId={studentId}
        />
      )}

      <Box
        component="main"
        sx={{
          height: "100vh",
          width: "100vw",
          //      bgcolor: "red",
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {/* القسم الاول   */}
        <Box
          component="section"
          sx={{
            height: "50%",
            width: "100%",
            //    bgcolor: "green",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* عنوان القسم  الاول  */}
          <Box
            sx={{
              width: "100%",
              height: "20%",
              //    bgcolor: "blue",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                color: theme.palette.usermangment.title,
                bgcolor: theme.palette.usermangment.bgtitle,
                width: "150px",
                height: "45px",
                textAlign: "center",
                mr: "20px",
                borderRadius: "11px",
              }}
            >
              مشرفين
            </Typography>
          </Box>
          {/*  قسم البحث والازرار  */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "20%",
              //   bgcolor: "greenyellow",
              justifyContent: "space-between",
            }}
          >
            <FormInput
              startIcon={<SearchIcon />}
              placeholder="البحث عن مشرفين"
              containerStyle={{ width: "30%", mr: "20px" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <Box
              sx={{
                width: "40%",
                height: "100%",
                //    bgcolor: "burlywood",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                justifyContent: "end",
              }}
            >
              <FormControl sx={{ width: "20%" }}>
                <Select
                  id="serchdoc"
                  value={sorting}
                  onChange={handleChange}
                  displayEmpty
                  sx={{
                    height: "35px",
                    bgcolor: theme.palette.usermangment.select,
                  }}
                >
                  <MenuItem value="" disabled>
                    ترتيب حسب
                  </MenuItem>
                  <MenuItem value="name "> الاسم</MenuItem>
                  <MenuItem value="email ">الايميل</MenuItem>
                  <MenuItem value="created_at">تاريخ التسجبل</MenuItem>
                  <MenuItem value=""> بدون ترتيب </MenuItem>
                </Select>
              </FormControl>
              {/* زر رفع ملف المشرفين */}
              <>
                <input
                  type="file"
                  id="doctor-file"
                  onChange={handleFileChange}
                  accept=".xlsx,.xls"
                  style={{ display: "none" }}
                />

                <label htmlFor="doctor-file">
                  <Button
                    component="span"
                    variant="contained"
                    startIcon={<WifiProtectedSetupIcon sx={{ ml: "9px" }} />}
                    disabled={isLoading}
                    sx={{
                      bgcolor: theme.palette.usermangment.up,
                      pl: "12px",
                      fontSize: "19px",
                      pr: "2px",
                    }}
                  >
                    {isLoading ? "جاري الرفع..." : "رفع ملف المشرفين "}
                  </Button>
                </label>
              </>
              <Button
                variant="contained"
                onClick={() => setOpenPubDoc(true)}
                startIcon={<PersonAddAlt1Icon sx={{ ml: "9px" }} />}
                sx={{
                  bgcolor: theme.palette.usermangment.add,
                  pl: "12px",
                  fontSize: "19px",
                  pr: "2px",
                  ml: "20px",
                }}
              >
                اضافة مشرف
              </Button>
            </Box>
          </Box>
          {/* قسم الجدول  */}
          <Box
            sx={{
              height: "60%",
              width: "100%",
              overflow: "auto",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {showSkeletonDoctors ? (
              <TableContainer component={Paper} dir="rtl">
                <Table sx={{ minWidth: 700 }} aria-label="skeleton table">
                  <TableHead>
                    <TableRow>
                      {columns1.map((col) => (
                        <TableCell key={col.id} align="center">
                          <Skeleton variant="text" width={80} />
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[...Array(5)].map((_, rowIndex) => (
                      <TableRow key={rowIndex}>
                        {columns1.map((col, colIndex) => (
                          <TableCell key={colIndex} align="center">
                            <Skeleton variant="text" width="90%" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : showNoDoctorResults ? (
              <Typography
                sx={{
                  mt: 2,
                  textAlign: "center",
                  fontSize: "1.2rem",
                  color: theme.palette.text.secondary,
                }}
              >
                لا يوجد مشرفين بهذه المواصفات.
              </Typography>
            ) : (
              <CustomTable
                columns={columns1}
                rows={isDoctorSearchingByTerm ? filteredRows : sortedRows}
                renderCell={(columnId, row) => {
                  if (columnId === "name") {
                    return (
                      <Stack direction="row" alignItems="center" gap={1}>
                        <Avatar
                          src={row.avatar}
                          sx={{ width: 32, height: 32 }}
                        />
                        <Typography>{row.name}</Typography>
                      </Stack>
                    );
                  }
                  if (columnId === "actions") {
                    return (
                      <>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => {
                            setDoctorId(row.id);
                            setDoctorName(row.name);
                            setConfirmOpen(true);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => {
                            setDoctorId(row.id);
                            setOpenPubEdaitDoc(true);
                          }}
                        >
                          <EditIcon />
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
        {/* القسم الثاني */}
        <Box
          component="section"
          sx={{
            height: "50%",
            width: "100%",
            //   bgcolor: "green",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* عنوان القسم  الثاني   */}
          <Box
            sx={{
              width: "100%",
              height: "20%",
              //    bgcolor: "blue",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                color: theme.palette.usermangment.title,
                bgcolor: theme.palette.usermangment.bgtitle,
                width: "150px",
                height: "45px",
                textAlign: "center",
                mr: "20px",
                borderRadius: "11px",
              }}
            >
              طلاب
            </Typography>
          </Box>
          {/*  قسم البحث والازرار  */}
          <Box
            sx={{
              display: "flex",
              width: "100%",
              height: "20%",
              //     bgcolor: "greenyellow",
              justifyContent: "space-between",
            }}
          >
            <FormInput
              startIcon={<SearchIcon />}
              placeholder="البحث عن طلاب"
              containerStyle={{ width: "30%", mr: "20px" }}
              value={studentSearchTerm}
              onChange={(e) => setStudentSearchTerm(e.target.value)}
            />

            <Box
              sx={{
                width: "40%",
                height: "100%",
                //  bgcolor: "burlywood",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                justifyContent: "end",
              }}
            >
              <FormControl sx={{ width: "20%" }}>
                <Select
                  id="studentSort"
                  value={studentSorting}
                  onChange={handleStudentSortChange}
                  displayEmpty
                  sx={{
                    height: "35px",
                    bgcolor: theme.palette.usermangment.select,
                  }}
                >
                  <MenuItem value="" disabled>
                    ترتيب حسب
                  </MenuItem>
                  <MenuItem value="university_number">الرقم الجامعي</MenuItem>
                  <MenuItem value="student_status ">الوضع الدراسي</MenuItem>
                  <MenuItem value="name "> الاسم</MenuItem>
                  <MenuItem value=""> بدون ترتيب</MenuItem>
                </Select>
              </FormControl>

              <>
                <input
                  type="file"
                  id="student-file"
                  onChange={handleStudentFileChange}
                  accept=".xlsx,.xls"
                  style={{ display: "none" }}
                />
                <label htmlFor="student-file">
                  <Button
                    component="span"
                    variant="contained"
                    startIcon={<WifiProtectedSetupIcon sx={{ ml: "9px" }} />}
                    disabled={isUploadingStudents}
                    sx={{
                      bgcolor: theme.palette.usermangment.up,
                      pl: "12px",
                      fontSize: "19px",
                      pr: "2px",
                    }}
                  >
                    {isUploadingStudents ? "جاري الرفع..." : "رفع ملف الطلاب"}
                  </Button>
                </label>
              </>

              <Button
                variant="contained"
                onClick={() => setOpenPubStudent(true)}
                startIcon={<PersonAddAlt1Icon sx={{ ml: "9px" }} />}
                sx={{
                  bgcolor: theme.palette.usermangment.add,
                  pl: "12px",
                  fontSize: "19px",
                  pr: "2px",
                  ml: "20px",
                }}
              >
                اضافة طالب
              </Button>
            </Box>
          </Box>
          {/* قسم الجدول  */}
          <Box
            sx={{
              height: "60%",
              width: "100%",
              overflow: "auto",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {showSkeleton ? (
              // SKELETON TABLE نفسه تبعك
              <TableContainer component={Paper} dir="rtl">
                <Table sx={{ minWidth: 700 }}>
                  <TableHead>
                    <TableRow>
                      {columns2.map((c) => (
                        <TableCell key={c.id} align="center">
                          <Skeleton variant="text" width={80} />
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[...Array(6)].map((_, i) => (
                      <TableRow key={i}>
                        {columns2.map((c, j) => (
                          <TableCell key={j} align="center">
                            <Skeleton variant="text" width="90%" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : showNoResults ? (
              <Typography
                sx={{
                  mt: 2,
                  textAlign: "center",
                  fontSize: "1.2rem",
                  color: theme.palette.text.secondary,
                }}
              >
                لا يوجد طلاب بهذه المواصفات.
              </Typography>
            ) : (
              <>
                <CustomTable
                  columns={columns2}
                  rows={studentsTableRows}
                  renderCell={(columnId, row) => {
                    if (columnId === "actions") {
                      return (
                        <>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => {
                              setStudentId(row.id);
                              setOpenDeleteStudentDialog(true);
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>

                          <IconButton
                            color="primary"
                            size="small"
                            onClick={() => {
                              setStudentId(row.id);
                              setOpenPubEdaitStudent(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        </>
                      );
                    }
                    return row[columnId];
                  }}
                />

                {/* زر تحميل المزيد يظهر فقط لما ما في بحث */}
                {!isSearching && (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", mt: 1 }}
                  >
                    {!usingSorted
                      ? hasNextPage && (
                          <Button
                            variant="outlined"
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                          >
                            {isFetchingNextPage
                              ? "جارِ التحميل..."
                              : "تحميل المزيد"}
                          </Button>
                        )
                      : hasNextPageSorted && (
                          <Button
                            variant="outlined"
                            onClick={() => fetchNextPageSorted()}
                            disabled={isFetchingNextPageSorted}
                          >
                            {isFetchingNextPageSorted
                              ? "جارِ التحميل..."
                              : "تحميل المزيد"}
                          </Button>
                        )}
                  </Box>
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>

      <Dialog
        open={confirmOpen}
        onClose={() => !isDeleting && setConfirmOpen(false)}
      >
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 1 }}>
            {`هل أنت متأكد من حذف المشرف${
              doctorName ? ` "${doctorName}"` : ""
            }؟ لا يمكن التراجع عن هذه العملية.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={isDeleting}>
            إلغاء
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => deleteDoctor()}
            disabled={isDeleting}
          >
            {isDeleting ? "جارٍ الحذف..." : "حذف"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDeleteStudentDialog}
        onClose={() => setOpenDeleteStudentDialog(false)}
      >
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <DialogContentText>
            هل أنت متأكد أنك تريد حذف هذا الطالب؟
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteStudentDialog(false)}>
            إلغاء
          </Button>
          <Button color="error" onClick={() => deleteStudent()} autoFocus>
            حذف
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
