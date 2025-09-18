// imports الإضافية
import { Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";

export default function SkeletonTable({ columns, rowCount = 6 }) {
  return (
    <TableContainer component={Paper} dir="rtl">
      <Table sx={{ minWidth: 700 }}>
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell
                align="center"
                key={col.id}
                sx={{ fontSize: 19, ...(col.width && { width: col.width }) }}
              >
                <Skeleton variant="text" />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from({ length: rowCount }).map((_, rIdx) => (
            <TableRow key={`sk-row-${rIdx}`}>
              {columns.map((col) => (
                <TableCell
                  align="center"
                  key={`${col.id}-${rIdx}`}
                  sx={{ ...(col.width && { width: col.width }) }}
                >
                
                  {col.id === "name" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <Skeleton variant="rectangular" height={18} />
                      <Skeleton variant="rectangular" height={18} width="70%" />
                    </div>
                  ) : (
                    <Skeleton variant="rectangular" height={18} />
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
