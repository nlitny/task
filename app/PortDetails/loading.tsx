import {
  Box,
  CircularProgress,
  Typography,
  Paper,
  LinearProgress,
} from "@mui/material";

export default function Loading() {
  return (
    <Box sx={{ backgroundColor: "#EFEEEA", height: "100vh", p: 3  }}>
      {/* Main loading area */}
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        gap={3}
      >
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="text.secondary">
          Loading Shipping Dashboard...
        </Typography>
        <Typography
          variant="body2"
          color="text.disabled"
          textAlign="center"
          maxWidth={400}
        >
          Fetching latest port activities, vessel positions, and cargo
          information from our maritime network
        </Typography>
      </Box>

      {/* Loading skeleton cards */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          justifyContent: "center",
          flexWrap: "wrap",
          mb: 4,
        }}
      >
        {[1, 2, 3, 4].map((item) => (
          <Paper key={item} sx={{ p: 2, minWidth: 200, textAlign: "center" }}>
            <Box sx={{ height: 20, mb: 1 }}>
              <LinearProgress />
            </Box>
            <Typography variant="caption" color="text.secondary">
              Loading data {item}...
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
