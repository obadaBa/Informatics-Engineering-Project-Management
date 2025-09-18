import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  tableCellClasses,
  styled,
  Box,
  useTheme,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.usermangment.head,
    color: theme.palette.usermangment.texthead,
    fontSize: 19,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 19,
  },
}));

const StyledTableRow = styled(TableRow)(() => ({}));

export default function CustomTable({
  columns = [],
  rows,
  renderCell,
  cellStyle = {},
}) {
  const theme = useTheme();

  const safeRows = useMemo(() => {
    if (Array.isArray(rows)) return rows;

    if (Array.isArray(rows?.data)) return rows.data;
    if (Array.isArray(rows?.items)) return rows.items;

    if (rows && typeof rows === "object") return Object.values(rows);

    return [];
  }, [rows]);

  const colorOptions = [
    theme.palette.usermangment.blue,
    theme.palette.usermangment.orange,
    theme.palette.usermangment.green,
  ];
  const [placeColorMap, setPlaceColorMap] = useState({});

  useEffect(() => {
    const stored = localStorage.getItem("placeColorMap");
    if (stored) setPlaceColorMap(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (Object.keys(placeColorMap).length > 0) {
      localStorage.setItem("placeColorMap", JSON.stringify(placeColorMap));
    }
  }, [placeColorMap]);

  const assignColorIfNeeded = (governorate) => {
    if (!governorate) return colorOptions[0];
    if (!placeColorMap[governorate]) {
      const newColor =
        colorOptions[Math.floor(Math.random() * colorOptions.length)];
      const updated = { ...placeColorMap, [governorate]: newColor };
      setPlaceColorMap(updated);
      return newColor;
    }
    return placeColorMap[governorate];
  };

  return (
    <TableContainer component={Paper} dir="rtl">
      <Table sx={{ minWidth: 700 }} aria-label="customized table">
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <StyledTableCell
                align="center"
                key={col.id}
                sx={{
                  ...cellStyle,
                  ...(col.width && { width: col.width }),
                }}
              >
                {col.label}
              </StyledTableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {safeRows.length === 0 ? (
            <StyledTableRow>
              <StyledTableCell align="center" colSpan={columns.length}>
                لا توجد بيانات
              </StyledTableCell>
            </StyledTableRow>
          ) : (
            safeRows.map((row, index) => (
              <StyledTableRow
                key={row?.id ? `row-${row.id}` : `index-${index}`}
                sx={{
                  backgroundColor:
                    index > 0 && index % 2 === 1
                      ? (t) => t.palette.usermangment.row
                      : "transparent",
                }}
              >
                {columns.map((col) => {
                  if (col.id === "governorate") {
                    const color = assignColorIfNeeded(row.governorate);
                    return (
                      <StyledTableCell
                        align="center"
                        key={col.id}
                        sx={{
                          ...cellStyle,
                          ...(col.width && { width: col.width }),
                        }}
                      >
                        <Box
                          sx={{
                            bgcolor: color,
                            px: 1.5,
                            py: 0.5,
                            borderRadius: "8px",
                            color: "white",
                            fontWeight: "bold",
                            display: "inline-block",
                            fontSize: "14px",
                          }}
                        >
                          {row.governorate}
                        </Box>
                      </StyledTableCell>
                    );
                  }

                  if (col.id === "student_status") {
                    const val = row[col.id];
                    return (
                      <StyledTableCell
                        align="center"
                        key={col.id}
                        sx={{
                          ...cellStyle,
                          ...(col.width && { width: col.width }),
                        }}
                      >
                        <Typography
                          sx={{
                            color:
                              typeof val === "string" &&
                              val.trim() === "re_project"
                                ? "red"
                                : "inherit",
                          }}
                        >
                          {val}
                        </Typography>
                      </StyledTableCell>
                    );
                  }
                  return (
                    <StyledTableCell
                      align="center"
                      key={col.id}
                      sx={{
                        ...cellStyle,
                        ...(col.width && { width: col.width }),
                      }}
                    >
                      {renderCell ? renderCell(col.id, row) : row[col.id]}
                    </StyledTableCell>
                  );
                })}
              </StyledTableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
