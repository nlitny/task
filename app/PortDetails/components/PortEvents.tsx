"use client";
import React, { useState, useRef, useMemo } from "react";
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
  alpha,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  TextField,
  Tooltip,
  Alert,
  Collapse,
  Slide,
  Zoom,
  Divider,
  Chip,
} from "@mui/material";
import {
  Add,
  Delete,
  FileCopy,
  AutoFixHigh,
  Warning,
  CheckCircle,
  Cancel,
  DeleteForever,
  Timeline,
  NewReleases,
  ContentCopy,
  Schedule,
  Lock,
  Error,
} from "@mui/icons-material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { PortActivity } from "../types/shipping";
import { grey } from "@mui/material/colors";

interface PortEventsProps {
  selectedPortId: string;
  portName: string;
  portActivities: PortActivity[];
  onAddActivity?: (activity: Omit<PortActivity, "id">) => void;
  onEditActivity?: (activityId: string, updates: Partial<PortActivity>) => void;
  onDeleteActivity?: (activityId: string) => void;
  onCloneActivity?: (activityId: string) => void;
  onAdjustActivity?: (activityId: string) => void;
}

const ACTIVITY_TYPES = [
  "Loading",
  "Unloading",
  "Waiting",
  "Berthing",
  "Unberthing",
  "Inspection",
  "Bunkering",
  "Maintenance",
] as const;

const PERCENTAGE_OPTIONS = [0, 50, 100] as const;

const Transition = React.forwardRef(function Transition(
  props: any,
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function PortEvents({
  selectedPortId,
  portName,
  portActivities,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onCloneActivity,
  onAdjustActivity,
}: PortEventsProps) {
  const theme = useTheme();
  const tableRef = useRef<HTMLDivElement>(null);

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    activityId: string | null;
    activityType: string;
  }>({ open: false, activityId: null, activityType: "" });

  const [adjustDialog, setAdjustDialog] = useState<{
    open: boolean;
    activityId: string | null;
    message: string;
  }>({ open: false, activityId: null, message: "" });
  const sortedActivities = useMemo(() => {
    const filtered = portActivities.filter(
      (activity) => activity.portId === selectedPortId
    );

    const clonedActivities = filtered.filter((a) => a.isCloned);
    const newActivities = filtered.filter((a) => a.isNew);
    const existingActivities = filtered.filter(
      (a) => !a.isNew && !a.isCloned && a.fromDateTime
    );

    const sortedExisting = existingActivities.sort((a, b) => {
      const dateA = new Date(a.fromDateTime!);
      const dateB = new Date(b.fromDateTime!);
      return dateA.getTime() - dateB.getTime();
    });

    const sortedCloned = clonedActivities.sort((a, b) => {
      if (!a.fromDateTime || !b.fromDateTime) return 0;
      return (
        new Date(a.fromDateTime).getTime() - new Date(b.fromDateTime).getTime()
      );
    });

    return [...sortedCloned, ...sortedExisting, ...newActivities];
  }, [portActivities, selectedPortId]);

  const formatDateTime = (dateTime: Date | string | null) => {
    if (!dateTime) return "Auto-calculated...";
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  const handleAddNewActivity = () => {
    const newActivity: Omit<PortActivity, "id"> = {
      portId: selectedPortId,
      day: "",
      activityType: "Loading",
      fromDateTime: "",
      duration: "00d 00:00:00",
      percentage: 100,
      toDateTime: null,
      remarks: "",
      deductions: "00d 00:00:00",
      actions: { edit: true, delete: true, clone: false },
      isHighlighted: false,
      needsAdjustment: false,
      isNew: false,
      isCloned: false,
    };

    onAddActivity?.(newActivity);
  };

  const handleDateTimeChange = (
    activityId: string,
    newDateTime: Date | null
  ) => {
    if (!newDateTime) return;

    const adjustedDateTime = new Date(newDateTime);
    adjustedDateTime.setSeconds(0, 0);

    const updates: Partial<PortActivity> = {
      fromDateTime: adjustedDateTime.toISOString(),
      day: adjustedDateTime.toLocaleDateString("en-US", { weekday: "long" }),
      isNew: false,
      isCloned: false,
      isHighlighted: false,
      needsAdjustment: false,
    };

    onEditActivity?.(activityId, updates);
  };

  const handlePercentageChange = (activityId: string, percentage: number) => {
    const updates: Partial<PortActivity> = {
      percentage: percentage as 0 | 50 | 100,
    };

    onEditActivity?.(activityId, updates);
  };

  const handleCloneActivity = (activityId: string) => {
    const activity = sortedActivities.find((a) => a.id === activityId);

    if (!activity?.actions.clone) {
      setAdjustDialog({
        open: true,
        activityId: null,
        message:
          "❌ Cannot clone the first activity! Only activities after the first one can be cloned.",
      });
      return;
    }

    onCloneActivity?.(activityId);
  };

  const handleDeleteActivity = (activityId: string) => {
    const activity = sortedActivities.find((a) => a.id === activityId);
    setDeleteDialog({
      open: true,
      activityId,
      activityType: activity?.activityType || "Activity",
    });
  };

  const confirmDelete = () => {
    if (deleteDialog.activityId) {
      onDeleteActivity?.(deleteDialog.activityId);
    }
    setDeleteDialog({ open: false, activityId: null, activityType: "" });
  };

  const cancelDelete = () => {
    setDeleteDialog({ open: false, activityId: null, activityType: "" });
  };

  // Adjust Activity
  const handleAdjustActivity = (activityId: string) => {
    setAdjustDialog({
      open: true,
      activityId,
      message:
        "This activity has scheduling conflicts. Would you like to automatically adjust its timing to maintain proper sequence?",
    });
  };

  const confirmAdjust = () => {
    if (adjustDialog.activityId) {
      onAdjustActivity?.(adjustDialog.activityId);
    }
    setAdjustDialog({ open: false, activityId: null, message: "" });
  };

  const cancelAdjust = () => {
    setAdjustDialog({ open: false, activityId: null, message: "" });
  };

  const handleRemarksChange = (activityId: string, remarks: string) => {
    onEditActivity?.(activityId, { remarks });
  };

  const handleActivityTypeChange = (
    activityId: string,
    activityType: string
  ) => {
    onEditActivity?.(activityId, { activityType: activityType as any });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box ref={tableRef}>
        <Box
          sx={{
            p: 2,
            borderBottom: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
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
              Port Activity
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<Add />}
            onClick={handleAddNewActivity}
            sx={{
              borderRadius: 1,
              color: "black",
              textTransform: "none",
              fontWeight: 600,
              px: 3,
              py: 1.5,
              background: grey[300],
              transition: "all 0.3s ease",
            }}
          >
            Add New
          </Button>
        </Box>

        <TableContainer sx={{ maxHeight: "60vh" }}>
          <Table stickyHeader size="medium">
            <TableHead>
              <TableRow>
                {[
                  { label: "Day", width: 100 },
                  { label: "Activity Type", width: 130 },
                  { label: "From Date & Time", width: 220 },
                  { label: "Duration", width: 140 },
                  { label: "%", width: 80 },
                  { label: "To Date Time", width: 220 },
                  { label: "Remarks", width: 300 },
                  { label: "Deductions", width: 140 },
                  { label: "Actions", width: 140 },
                ].map((col) => (
                  <TableCell
                    key={col.label}
                    sx={{
                      fontWeight: 700,
                      minWidth: col.width,
                      backgroundColor: grey[200],
                      borderBottom: `2px solid ${theme.palette.primary.main}`,
                      textAlign:
                        col.label === "%" || col.label === "Actions"
                          ? "center"
                          : "left",
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedActivities.map((activity, index) => {
                const hasConflict =
                  activity.isHighlighted &&
                  !activity.isCloned &&
                  !activity.isNew;
                const isNewOrPending =
                  activity.isNew || activity.isCloned || !activity.fromDateTime;

                return (
                  <React.Fragment key={activity.id}>
                    <Zoom in timeout={300 + index * 100}>
                      <TableRow
                        sx={{
                          backgroundColor: activity.isCloned
                            ? alpha(theme.palette.info.main, 0.12)
                            : hasConflict
                            ? alpha(theme.palette.error.main, 0.12)
                            : activity.isNew
                            ? alpha(theme.palette.success.main, 0.08)
                            : index % 2 === 0
                            ? "white"
                            : alpha(theme.palette.grey[50], 0.7),
                          borderLeft: activity.isCloned
                            ? `6px solid ${theme.palette.info.main}`
                            : hasConflict
                            ? `6px solid ${theme.palette.error.main}`
                            : activity.isNew
                            ? `6px solid ${theme.palette.success.main}`
                            : `6px solid ${theme.palette.primary.light}`,
                          "&:hover": {
                            backgroundColor: activity.isCloned
                              ? alpha(theme.palette.info.main, 0.2)
                              : hasConflict
                              ? alpha(theme.palette.error.main, 0.18)
                              : activity.isNew
                              ? alpha(theme.palette.success.main, 0.15)
                              : alpha(theme.palette.primary.main, 0.06),
                            transform: "scale(1.002)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        {/* Day */}
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {activity.day || "-"}
                          </Typography>
                        </TableCell>

                        {/* Activity Type */}
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={activity.activityType}
                            onChange={(e) =>
                              handleActivityTypeChange(
                                activity.id,
                                e.target.value
                              )
                            }
                            disabled={!activity.actions.edit}
                            sx={{
                              minWidth: 120,
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  border: "none",
                                },
                                "&:hover fieldset": {
                                  border: "none",
                                },
                                "&.Mui-focused fieldset": {
                                  border: "none",
                                },
                              },
                            }}
                          >
                            {ACTIVITY_TYPES.map((type) => (
                              <MenuItem key={type} value={type}>
                                {type}
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>

                        {/* From Date & Time */}
                        <TableCell>
                          <DateTimePicker
                            value={
                              activity.fromDateTime
                                ? new Date(activity.fromDateTime)
                                : null
                            }
                            onChange={(newValue) =>
                              handleDateTimeChange(activity.id, newValue)
                            }
                            disabled={!activity.actions.edit}
                            format="yyyy/MM/dd HH:mm:ss"
                            ampm={false}
                            slotProps={{
                              textField: {
                                size: "small",
                                sx: {
                                  minWidth: 200,
                                  "& .MuiOutlinedInput-root": {
                                    "& fieldset": {
                                      border: "none",
                                    },
                                    "&:hover fieldset": {
                                      border: "none",
                                    },
                                    "&.Mui-focused fieldset": {
                                      border: "none",
                                    },
                                    backgroundColor:
                                      activity.isCloned &&
                                      !activity.fromDateTime
                                        ? alpha(theme.palette.warning.main, 0.1)
                                        : "inherit",
                                  },
                                },
                                placeholder: "Set precise date & time",
                                helperText:
                                  activity.isCloned && !activity.fromDateTime
                                    ? "Please set the start time"
                                    : "",
                              },
                              actionBar: {
                                actions: ["accept", "cancel", "clear"],
                              },
                            }}
                          />
                        </TableCell>

                        {/* Duration */}
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "0.875rem",
                              fontWeight: 500,
                            }}
                          >
                            {activity.duration}
                          </Typography>
                        </TableCell>

                        {/* Percentage */}
                        <TableCell align="center">
                          <TextField
                            select
                            size="small"
                            value={activity.percentage}
                            onChange={(e) =>
                              handlePercentageChange(
                                activity.id,
                                parseInt(e.target.value)
                              )
                            }
                            disabled={!activity.actions.edit}
                            sx={{
                              minWidth: 70,
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  border: "none",
                                },
                                "&:hover fieldset": {
                                  border: "none",
                                },
                                "&.Mui-focused fieldset": {
                                  border: "none",
                                },
                              },
                            }}
                          >
                            {PERCENTAGE_OPTIONS.map((percentage) => (
                              <MenuItem key={percentage} value={percentage}>
                                {percentage}%
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>

                        {/* To Date Time (Read-only) */}
                        <TableCell>
                          <TextField
                            size="small"
                            value={formatDateTime(activity.toDateTime)}
                            disabled
                            sx={{
                              minWidth: 200,
                              "& .MuiInputBase-input.Mui-disabled": {
                                WebkitTextFillColor:
                                  theme.palette.text.secondary,
                                backgroundColor: "none",
                              },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  border: "none",
                                },
                                "&:hover fieldset": {
                                  border: "none",
                                },
                                "&.Mui-focused fieldset": {
                                  border: "none",
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <Lock
                                  sx={{
                                    fontSize: 16,
                                    mr: 1,
                                    color: "action.disabled",
                                  }}
                                />
                              ),
                            }}
                          />
                        </TableCell>

                        {/* Remarks */}
                        <TableCell>
                          <TextField
                            multiline
                            maxRows={3}
                            size="small"
                            value={activity.remarks}
                            onChange={(e) =>
                              handleRemarksChange(activity.id, e.target.value)
                            }
                            disabled={!activity.actions.edit}
                            placeholder="Enter activity details..."
                            sx={{
                              minWidth: 280,
                              background: grey[100],
                              "& .MuiInputBase-root": {
                                fontSize: "0.875rem",
                              },
                              "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                  border: "none",
                                },
                                "&:hover fieldset": {
                                  border: "none",
                                },
                                "&.Mui-focused fieldset": {
                                  border: "none",
                                },
                              },
                            }}
                          />
                        </TableCell>

                        {/* Deductions */}
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "0.875rem",
                              fontWeight: 500,
                              color:
                                activity.deductions !== "00d 00:00:00"
                                  ? "error.main"
                                  : "inherit",
                            }}
                          >
                            {activity.deductions}
                          </Typography>
                        </TableCell>

                        {/* Actions */}
                        <TableCell align="center">
                          <Box
                            sx={{
                              display: "flex",
                              gap: 0.5,
                              justifyContent: "center",
                            }}
                          >
                            {/* Delete Action */}
                            {activity.actions.delete && (
                              <Tooltip title="Delete Activity">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    handleDeleteActivity(activity.id)
                                  }
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: alpha(
                                        theme.palette.error.main,
                                        0.1
                                      ),
                                    },
                                  }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {activity.actions.clone && (
                              <Tooltip title="Clone Activity">
                                <IconButton
                                  size="small"
                                  color="info"
                                  onClick={() =>
                                    handleCloneActivity(activity.id)
                                  }
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: alpha(
                                        theme.palette.info.main,
                                        0.1
                                      ),
                                    },
                                  }}
                                >
                                  <FileCopy fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                            {hasConflict && (
                              <Tooltip title="Auto-Adjust Timing">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  onClick={() =>
                                    handleAdjustActivity(activity.id)
                                  }
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: alpha(
                                        theme.palette.warning.main,
                                        0.1
                                      ),
                                    },
                                  }}
                                >
                                  <AutoFixHigh fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    </Zoom>
                    {hasConflict && (
                      <TableRow>
                        <TableCell colSpan={10} sx={{ p: 0 }}>
                          <Collapse in={hasConflict}>
                            <Alert
                              severity="error"
                              variant="outlined"
                              sx={{
                                m: 1,
                                borderRadius: 2,
                                "& .MuiAlert-icon": {
                                  alignItems: "center",
                                },
                              }}
                              action={
                                <Button
                                  size="small"
                                  startIcon={<AutoFixHigh />}
                                  onClick={() =>
                                    handleAdjustActivity(activity.id)
                                  }
                                  sx={{ textTransform: "none" }}
                                >
                                  Auto-Adjust
                                </Button>
                              }
                            >
                              <strong>Scheduling Conflict Detected:</strong>{" "}
                              This activity overlaps with other activities or
                              has timing issues. Click "Auto-Adjust" to fix
                              automatically.
                            </Alert>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Empty State */}
              {sortedActivities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 8 }}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      <Schedule
                        sx={{ fontSize: 60, color: "text.disabled", mb: 2 }}
                      />
                      <Typography
                        variant="h6"
                        color="text.secondary"
                        gutterBottom
                      >
                        No Activities Scheduled
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.disabled"
                        sx={{ mb: 3 }}
                      >
                        Start by adding your first port activity
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={handleAddNewActivity}
                        sx={{ textTransform: "none" }}
                      >
                        Add First Activity
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialog.open}
          onClose={cancelDelete}
          TransitionComponent={Transition}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <DeleteForever color="error" />
            Sure to delete?
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this{" "}
              <strong>{deleteDialog.activityType}</strong> activity?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
            <Button onClick={cancelDelete} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              color="error"
              variant="contained"
              startIcon={<Delete />}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Ok
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={adjustDialog.open}
          onClose={cancelAdjust}
          TransitionComponent={Transition}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {adjustDialog.activityId ? (
              <>
                <AutoFixHigh color="warning" />
                Auto-Adjust Activity
              </>
            ) : (
              <>
                <Error color="error" />
                Clone Not Allowed
              </>
            )}
          </DialogTitle>
          <DialogContent>
            <Typography>{adjustDialog.message}</Typography>
            {adjustDialog.activityId && (
              <Alert severity="info" sx={{ mt: 2 }}>
                The system will automatically position this activity to avoid
                conflicts with other scheduled activities.
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
            <Button onClick={cancelAdjust} sx={{ textTransform: "none" }}>
              {adjustDialog.activityId ? "Cancel" : "OK"}
            </Button>
            {adjustDialog.activityId && (
              <Button
                onClick={confirmAdjust}
                color="warning"
                variant="contained"
                startIcon={<AutoFixHigh />}
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                Auto-Adjust
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}
