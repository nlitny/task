import {
  Box,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";
import { EventAvailable } from "@mui/icons-material";

export function PortEventsSkeleton() {
  const theme = useTheme();

  return (
    <Paper sx={{ overflow: "hidden", borderRadius: 3, boxShadow: 3 }}>
      {/* Header Skeleton */}
      <Box
        sx={{
          p: 3,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, display: "flex", alignItems: "center" }}
          >
            <EventAvailable sx={{ mr: 1, color: theme.palette.primary.main }} />
            Port Activity
          </Typography>

          <Skeleton variant="rounded" width={120} height={36} />
        </Box>
      </Box>

      {/* Table Skeleton */}
      <TableContainer>
        <Table size="medium" stickyHeader>
          <TableHead>
            <TableRow>
              {[
                "Day",
                "Activity Type",
                "From date & time",
                "Duration",
                "%",
                "To Date Time",
                "Remarks",
                "Deductions",
                "Actions",
              ].map((header) => (
                <TableCell
                  key={header}
                  sx={{
                    fontWeight: 600,
                    backgroundColor: theme.palette.grey[100],
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {[1, 2, 3].map((index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton variant="text" width={40} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="rounded" width={100} height={32} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="rounded" width={140} height={32} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={60} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="rounded" width={60} height={32} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={120} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="rounded" width={150} height={32} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={60} />
                </TableCell>
                <TableCell>
                  <Box
                    sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}
                  >
                    <Skeleton variant="circular" width={32} height={32} />
                    <Skeleton variant="circular" width={32} height={32} />
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
