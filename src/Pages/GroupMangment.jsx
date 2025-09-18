import {
  Box,
  Button,
  FormControl,
  Grid,
  MenuItem,
  Select,
  Typography,
  useTheme,
  Skeleton,
} from "@mui/material";
import FormInput from "../components/common/FormInput";
import SearchIcon from "@mui/icons-material/Search";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import JoinRequest from "../Pub_up/Join_Request";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Axios } from "../Api/axios";
import { GROUPS } from "../Api/api";
import dark from "../Assets/night.svg";
import groupFallback from "../Assets/light.svg";

const PLACEHOLDER_IMG = groupFallback;

export default function GroupMangment({ mode }) {
  const [openPopup, setOpenPub] = useState(false);
  const theme = useTheme();

  const [filterKey, setFilterKey] = useState("");
  const nav = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // جلب كل المجموعات
  const { data: groups = [], isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const res = await Axios.get(GROUPS);
      return res.data;
    },
    select: (res) => {
      const list = Array.isArray(res?.["0"]) ? res["0"] : [];
      return list.map((g) => {
        const form1 = g.project_form_1 ?? null;
        const form2 = g.project_form_2 ?? null;
        const count = Number.isFinite(g.number_of_members)
          ? g.number_of_members
          : 0;
        return {
          id: g.id,
          name: g.name ?? "-",
          image: g.image || null,
          number_of_members: count,
          max_members: count === 6 ? 6 : 5,
          forms: [form1, form2].filter(Boolean),
          has_form1: Boolean(form1),
          has_form2: Boolean(form2),
        };
      });
    },
  });

  // بحث عن المجموعات بالاسم
  const { mutate: searchGroups, isLoading: isSearching } = useMutation({
    mutationKey: ["search-groups"],
    mutationFn: async (term) => {
      const res = await Axios.get(`http://localhost/api/admin/groups/search`, {
        params: { name: term },
      });
      return res.data;
    },
    onSuccess: (res) => {
      const list = Array.isArray(res?.["0"]) ? res["0"] : [];
      const mapped = list.map((g) => {
        const form1 = g.project_form_1 ?? null;
        const form2 = g.project_form_2 ?? null;
        const count = Number.isFinite(g.number_of_members)
          ? g.number_of_members
          : 0;
        return {
          id: g.id,
          name: g.name ?? "-",
          image: g.image || null,
          number_of_members: count,
          max_members: count === 6 ? 6 : 5,
          forms: [form1, form2].filter(Boolean),
          has_form1: Boolean(form1),
          has_form2: Boolean(form2),
        };
      });
      setSearchResults(mapped);
    },
  });

  useEffect(() => {
    const term = searchTerm.trim();
    if (term === "") {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(() => {
      searchGroups(term);
    }, 300);
    return () => clearTimeout(t);
  }, [searchTerm, searchGroups]);

  const isTypingSearch = searchTerm.trim() !== "";
  const filteredList = useMemo(() => {
    const base = isTypingSearch ? searchResults : groups;
    if (filterKey === "") return base;
    return base.filter((g) =>
      filterKey === "form1" ? g.has_form1 : g.has_form2
    );
  }, [isTypingSearch, searchResults, groups, filterKey]);

  const showSkeleton = isLoading || (isTypingSearch && isSearching);

  const renderGroupCardSkeleton = (idx) => (
    <Grid
      key={`skeleton-${idx}`}
      item
      xs={6}
      sx={{
        height: "20%",
        width: "41%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ height: "100%", width: "100%", mr: "10px", display: "flex" }}>
        <Skeleton
          variant="rounded"
          sx={{
            height: "100px",
            width: "120px",
            mt: "17px",
            borderRadius: "14px",
          }}
        />
        <Box
          sx={{
            width: "60%",
            height: "67%",
            mt: "20px",
            display: "flex",
            flexDirection: "column",
            pr: 2,
          }}
        >
          <Skeleton variant="text" width="70%" height={32} sx={{ mb: 1 }} />
          <Box
            sx={{
              width: "75%",
              height: "40%",
              display: "flex",
              gap: 1,
              mt: "7px",
            }}
          >
            <Skeleton variant="rounded" width="45%" height={24} />
            <Skeleton variant="rounded" width="45%" height={24} />
          </Box>
        </Box>
        <Box
          sx={{
            width: "40%",
            height: "67%",
            mt: "20px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{ display: "flex", alignItems: "center", mr: "48px", mb: 1 }}
          >
            <Skeleton variant="text" width={60} height={36} />
            <PeopleAltIcon sx={{ color: theme.palette.GroupMangment?.btn }} />
          </Box>
          <Skeleton
            variant="rounded"
            width={110}
            height={25}
            sx={{ borderRadius: "20px" }}
          />
        </Box>
      </Box>
      <Box
        sx={{
          width: "50%",
          height: "3px",
          bgcolor: theme.palette.GroupMangment?.linecard,
          mr: "150px",
          mt: 1,
        }}
      />
    </Grid>
  );

  const fallback = mode === "dark" ? dark : PLACEHOLDER_IMG;

  return (
    <>
      {openPopup && <JoinRequest setOpenPub={setOpenPub} />}

      <Box
        component="main"
        sx={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* القسم الاول */}
        <Box
          sx={{
            width: "100%",
            height: "20%",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "30%",
              height: "100%",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                bgcolor: theme.palette.GroupMangment.bgcard,
                width: "180px",
                mr: "40px",
                textAlign: "center",
                color: theme.palette.GroupMangment.textcard,
                borderRadius: "12px",
              }}
            >
              المجموعات
            </Typography>

            <FormInput
              containerStyle={{ width: "90%", mr: "35px", mt: "12px" }}
              startIcon={<SearchIcon />}
              placeholder="ابحث بالاسم…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              width: "70%",
              height: "65%",
              alignItems: "end",
              justifyContent: "space-between",
            }}
          >
            <FormControl sx={{ width: "20%", mt: "70px" }}>
              <Select
                id="filter-groups"
                value={filterKey}
                onChange={(e) => setFilterKey(e.target.value)}
                displayEmpty
                sx={{
                  height: "35px",
                  bgcolor: theme.palette.usermangment.select,
                  borderRadius: "15px",
                }}
              >
                <MenuItem value="">بدون فلترة</MenuItem>
                <MenuItem value="form1">
                  المجموعات التي لديها project_form_1
                </MenuItem>
                <MenuItem value="form2">
                  المجموعات التي لديها project_form_2
                </MenuItem>
              </Select>
            </FormControl>

            <Button
              onClick={() => setOpenPub(true)}
              sx={{
                width: "190px",
                p: "6px",
                borderRadius: "18px",
                ml: "20px",
                bgcolor: theme.palette.GroupMangment.btn_pup,
                fontSize: "15px",
              }}
              startIcon={<PersonAddIcon sx={{ ml: "10px" }} />}
              variant="contained"
            >
              طلبات انضمام عضو سادس
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            width: "95%",
            height: "3px",
            bgcolor: theme.palette.GroupMangment.line,
            mr: "40px",
          }}
        />

        {/* القسم التاني */}
        <Grid
          container
          columnSpacing={29}
          rowSpacing={0}
          sx={{
            width: "98%",
            height: "80%",
            p: "10px",
            overflow: "auto",
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            mr: "20px",
          }}
        >
          {showSkeleton
            ? Array.from({ length: 8 }).map((_, i) =>
                renderGroupCardSkeleton(i)
              )
            : filteredList.map((group) => (
                <Grid
                  key={group.id}
                  item
                  xs={6}
                  sx={{
                    height: "20%",
                    width: "41%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      height: "100%",
                      width: "100%",
                      mr: "10px",
                      display: "flex",
                    }}
                  >
                    <Box
                      component="img"
                      src={group.image || fallback}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallback;
                      }}
                      sx={{
                        height: "100px",
                        width: "120px",
                        bgcolor: theme.palette.GroupMangment.avatar,
                        mt: "17px",
                        mr: "0px",
                        border: "none",
                        borderRadius: "14px",
                        objectFit: "cover",
                      }}
                    />

                    <Box
                      sx={{
                        width: "60%",
                        height: "67%",
                        mt: "20px",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <Typography variant="h5" sx={{ mr: "20px" }}>
                        {group.name}
                      </Typography>

                      <Box
                        sx={{
                          width: "75%",
                          height: "40%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-evenly",
                          mr: "6px",
                          mt: "7px",
                          gap: 1,
                        }}
                      >
                        {group.forms.length > 0 ? (
                          group.forms.map((form, idx) => (
                            <Typography
                              key={idx}
                              variant="body1"
                              sx={{
                                bgcolor: theme.palette.GroupMangment.bggroup,
                                color: theme.palette.GroupMangment.textgroup,
                                height: "23px",
                                px: 1,
                                borderRadius: "5px",
                                textAlign: "center",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                maxWidth: "48%",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={form}
                            >
                              {form}
                            </Typography>
                          ))
                        ) : (
                          <Typography
                            variant="body2"
                            sx={{ color: theme.palette.text.disabled }}
                          >
                            لا توجد استمارات
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        width: "40%",
                        height: "67%",
                        mt: "20px",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          mr: "48px",
                        }}
                      >
                        <Typography variant="h4" sx={{ ml: "2px" }}>
                          {`${group.number_of_members}/${group.max_members}`}
                        </Typography>
                        <PeopleAltIcon
                          sx={{ color: theme.palette.GroupMangment.btn }}
                        />
                      </Box>

                      <Button
                        onClick={() => {
                          nav("/groupdetails", {
                            state: { groupId: group.id },
                          });
                        }}
                        startIcon={
                          <RemoveRedEyeIcon
                            sx={{ ml: "10px", p: "0px", height: "18px" }}
                          />
                        }
                        variant="contained"
                        sx={{
                          height: "25px",
                          width: "110px",
                          borderRadius: "20px",
                          p: "0px",
                          pl: "7px",
                          bgcolor: theme.palette.GroupMangment.btn,
                        }}
                      >
                        معاينة المجموعة
                      </Button>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      width: "50%",
                      height: "3px",
                      bgcolor: theme.palette.GroupMangment.linecard,
                      mr: "150px",
                    }}
                  />
                </Grid>
              ))}

          {/* لا توجد نتائج */}
          {!showSkeleton && filteredList.length === 0 && (
            <Box sx={{ width: "100%", textAlign: "center", mt: 3 }}>
              <Typography variant="body1" color="text.secondary">
                لا توجد مجموعات مطابقة.
              </Typography>
            </Box>
          )}
        </Grid>
      </Box>
    </>
  );
}
