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
import { Schedule } from "@mui/icons-material";

export function PortsListSkeleton() {
  const theme = useTheme();

  return (
    <Box sx={{ display: "flex", gap: 3, height: "100%" }}>
      {/* Ports List Skeleton */}
      <Paper sx={{ flex: "0 0 400px", overflow: "hidden", borderRadius: 3 }}>
        <Box
          sx={{
            p: 2,
            backgroundColor: alpha(theme.palette.primary.main, 0.05),
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, display: "flex", alignItems: "center" }}
          >
            <Schedule sx={{ mr: 1, color: theme.palette.primary.main }} />
            Ports Overview
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Port</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">
                  Activities
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[1, 2, 3, 4, 5].map((index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Skeleton variant="circular" width={40} height={40} />
                      <Box>
                        <Skeleton variant="text" width={120} height={20} />
                        <Skeleton variant="text" width={80} height={16} />
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Skeleton variant="rounded" width={60} height={24} />
                  </TableCell>
                  <TableCell align="center">
                    <Skeleton variant="circular" width={24} height={24} />
                  </TableCell>
                  <TableCell align="center">
                    <Skeleton variant="circular" width={32} height={32} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Port Activities Skeleton */}
      <Paper sx={{ flex: 1, overflow: "hidden", borderRadius: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "400px",
            p: 4,
          }}
        >
          <Schedule
            sx={{ fontSize: 80, color: theme.palette.action.disabled, mb: 2 }}
          />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Loading...
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
