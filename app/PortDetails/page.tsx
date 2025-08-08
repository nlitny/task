import { Suspense } from "react";
import { ShippingDashboardWrapper } from "./components/ShippingDashboardWrapper";
import { ShippingData } from "./types/shipping";
import { mockShippingData } from "@/app/data/mockData";
import { Box, CircularProgress, Typography } from "@mui/material";

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getShippingData(): Promise<ShippingData> {
  // Simulate API call delay
  await delay(2000);

  // In real app, this would be an actual API call
  return mockShippingData;
}

function PageLoading() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        gap: 3,
      }}
    >
      <CircularProgress size={50} />
      <Typography variant="h6" color="text.secondary">
        Loading Port Activities...
      </Typography>
      <Typography variant="body2" color="text.disabled" textAlign="center">
        Please wait while we fetch the latest shipping data
      </Typography>
    </Box>
  );
}

async function ShippingDataLoader() {
  const data = await getShippingData();
  return <ShippingDashboardWrapper initialData={data} />;
}

export default function TaskPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Suspense fallback={<PageLoading />}>
        <ShippingDataLoader />
      </Suspense>
    </Box>
  );
}
