"use client";
import {
  alpha,
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useState, useRef } from "react";
import { Schedule, Visibility } from "@mui/icons-material";
import { Port, PortActivity } from "../types/shipping";
import { PortsListSkeleton } from "./PortsListSkeleton";
import { PortEventsSkeleton } from "./PortEventsSkeleton";
import PortEvents from "./PortEvents";
import { grey } from "@mui/material/colors";

interface PortsListProps {
  ports: Port[];
  portActivities: PortActivity[];
  isLoading?: boolean;
  onAddActivity?: (activity: Omit<PortActivity, "id">) => void;
  onEditActivity?: (activityId: string, updates: Partial<PortActivity>) => void;
  onDeleteActivity?: (activityId: string) => void;
  onCloneActivity?: (activityId: string) => void;
  onAdjustActivity?: (activityId: string) => void;
}

export function PortsList({
  ports,
  portActivities,
  isLoading,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onCloneActivity,
  onAdjustActivity,
}: PortsListProps) {
  const theme = useTheme();
  const eventsRef = useRef<HTMLDivElement>(null);
  const [selectedPortId, setSelectedPortId] = useState<string>("");
  const [loadingPortEvents, setLoadingPortEvents] = useState<boolean>(false);

  const formatNumber = (num: number | undefined): string => {
    if (!num) return "0";
    return new Intl.NumberFormat().format(num);
  };

  const handlePortSelect = (portId: string) => {
    if (selectedPortId === portId) {
      setTimeout(() => {
        eventsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
      return;
    }

    setLoadingPortEvents(true);
    setSelectedPortId(portId);

    setTimeout(() => {
      setLoadingPortEvents(false);
      setTimeout(() => {
        eventsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }, 800);
  };

  const getPortById = (portId: string) => {
    return ports.find((port) => port.id === portId);
  };

  const getFilteredActivities = (portId: string) => {
    return portActivities.filter((activity) => activity.portId === portId);
  };

  if (isLoading) {
    return <PortsListSkeleton />;
  }

  return (
    <Box>
      {/* Ports Overview */}
      <Paper
        sx={{
          overflow: "hidden",
          borderRadius: 3,
          mb: 3,
          boxShadow: "1px 2px 6px gray",
        }}
      >
        <Box 
          sx={{
            p: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: "4px",
                height: "24px",
                backgroundColor: theme.palette.primary.main,
                borderRadius: "2px",
              }}
            />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Lay Times
            </Typography>
          </Box>
        </Box>

        <TableContainer sx={{ maxHeight: "60vh" }}>
          <Table size="medium" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 200,
                    backgroundColor: grey[200],
                  }}
                >
                  Port
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 120,
                    backgroundColor: grey[200],
                  }}
                >
                  Cargo
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 100,
                    backgroundColor: grey[200],
                  }}
                >
                  F
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 100,
                    backgroundColor: grey[200],
                  }}
                >
                  BL Code
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 120,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Quantity
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 100,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  LD Rate
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 80,
                    backgroundColor: grey[200],
                  }}
                >
                  Term
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 100,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Dem Rate
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 100,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Dem Rate O
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 80,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Allowed
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 80,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Used
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 80,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Deduction
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 80,
                    backgroundColor: grey[200],
                  }}
                  align="right"
                >
                  Balance
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 120,
                    backgroundColor: grey[200],
                  }}
                >
                  Laycan From
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    minWidth: 120,
                    backgroundColor: grey[200],
                  }}
                >
                  Laycan To
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ports.map((port, index) => (
                <TableRow
                  key={port.id}
                  onClick={() => handlePortSelect(port.id)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor:
                      selectedPortId === port.id
                        ? alpha(theme.palette.primary.main, 0.1)
                        : index % 2 === 0
                        ? "white"
                        : alpha(theme.palette.grey[50], 0.5),
                    "&:hover": {
                      backgroundColor:
                        selectedPortId === port.id
                          ? alpha(theme.palette.primary.main, 0.15)
                          : alpha(theme.palette.primary.main, 0.04),
                    },
                    transition: "background-color 0.2s ease",
                    borderLeft:
                      selectedPortId === port.id
                        ? `4px solid ${theme.palette.primary.main}`
                        : "4px solid transparent",
                  }}
                >
                  {/* Port Name */}
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {port.name}
                      </Typography>
                      <Box
                        component="img"
                        src={`${port.FIcon}`}
                        alt="flag"
                        sx={{ width: 24, height: 16, borderRadius: "2px" }}
                      />
                    </Box>
                  </TableCell>

                  {/* Cargo */}
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {port.cargo || "-"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {port.flag || "-"}
                    </Typography>
                  </TableCell>

                  {/* BL Code */}
                  <TableCell>
                    <Typography
                      variant="body2"
                      color="primary"
                      sx={{ fontWeight: 600 }}
                    >
                      {port.blCode || "-"}
                    </Typography>
                  </TableCell>

                  {/* Quantity */}
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatNumber(port.quantity)}
                    </Typography>
                  </TableCell>

                  {/* LD Rate */}
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatNumber(port.ldRate)}
                    </Typography>
                  </TableCell>

                  {/* Term */}
                  <TableCell>
                    <Chip
                      label={port.term || "-"}
                      size="small"
                      variant="outlined"
                      sx={{ minWidth: 60 }}
                    />
                  </TableCell>

                  {/* Dem Rate */}
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatNumber(port.demRate)}
                    </Typography>
                  </TableCell>

                  {/* Dem Rate O */}
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatNumber(port.demRateO)}
                    </Typography>
                  </TableCell>

                  {/* Allowed */}
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {port.allowed || 0}
                    </Typography>
                  </TableCell>

                  {/* Used */}
                  <TableCell align="right">
                    <Typography variant="body2">{port.used || 0}</Typography>
                  </TableCell>

                  {/* Deduction */}
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      color={port.deduction ? "error.main" : "inherit"}
                    >
                      {port.deduction || 0}
                    </Typography>
                  </TableCell>

                  {/* Balance */}
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color:
                          (port.balance || 0) >= 0
                            ? "success.main"
                            : "error.main",
                      }}
                    >
                      {port.balance || 0}
                    </Typography>
                  </TableCell>

                  {/* Laycan From */}
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {port.laycanFrom
                        ? new Date(port.laycanFrom).toLocaleDateString()
                        : "-"}
                    </Typography>
                  </TableCell>

                  {/* Laycan To */}
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {port.laycanTo
                        ? new Date(port.laycanTo).toLocaleDateString()
                        : "-"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Port Activities Section */}
      <Paper
        ref={eventsRef}
        sx={{ flex: 1, overflow: "hidden", borderRadius: 3 ,boxShadow: "1px 2px 6px gray", mb:50}}
      >
        {!selectedPortId ? (
          // Empty state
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
              No Port Selected
            </Typography>
            <Typography
              variant="body2"
              color="text.disabled"
              textAlign="center"
            >
              Select a port from the list above to view its activities and
              manage events.
            </Typography>
          </Box>
        ) : loadingPortEvents ? (
          <PortEventsSkeleton />
        ) : (
          <PortEvents
            selectedPortId={selectedPortId}
            portName={getPortById(selectedPortId)?.name || "Unknown Port"}
            portActivities={getFilteredActivities(selectedPortId)}
            onAddActivity={onAddActivity}
            onEditActivity={onEditActivity}
            onDeleteActivity={onDeleteActivity}
            onCloneActivity={onCloneActivity}
            onAdjustActivity={onAdjustActivity}
          />
        )}
      </Paper>
    </Box>
  );
}
