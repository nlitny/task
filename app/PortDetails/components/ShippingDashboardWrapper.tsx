"use client";
import React, { useState, useCallback, useMemo } from "react";
import {
  Snackbar,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
} from "@mui/material";
import { PortsList } from "./PortsList";
import { ShippingData, PortActivity } from "@/app/PortDetails/types/shipping";

interface ShippingDashboardWrapperProps {
  initialData: ShippingData;
  isLoading?: boolean;
}

export function ShippingDashboardWrapper({
  initialData,
  isLoading = false,
}: ShippingDashboardWrapperProps) {
  const [shippingData, setShippingData] = useState<ShippingData>(initialData);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  }>({
    open: false,
    message: "",
    severity: "info",
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    activityId: string | null;
    activityType: string;
  }>({
    open: false,
    activityId: null,
    activityType: "",
  });

  const calculateDuration = useCallback(
    (from: Date | string | null, to: Date | string | null): string => {
      if (!from || !to) return "00d 00:00:00";

      const fromDate = new Date(from);
      const toDate = new Date(to);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime()))
        return "00d 00:00:00";

      const diffMs = toDate.getTime() - fromDate.getTime();
      if (diffMs <= 0) return "00d 00:00:00";

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / (24 * 3600));
      const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      return `${days.toString().padStart(2, "0")}d ${hours
        .toString()
        .padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    },
    []
  );

  const calculateDeduction = useCallback(
    (duration: string, percentage: number): string => {
      if (percentage === 100) return "00d 00:00:00";

      const match = duration.match(/(\d+)d (\d+):(\d+):(\d+)/);
      if (!match) return "00d 00:00:00";

      const days = parseInt(match[1]);
      const hours = parseInt(match[2]);
      const minutes = parseInt(match[3]);
      const seconds = parseInt(match[4]);

      const totalSeconds =
        days * 24 * 3600 + hours * 3600 + minutes * 60 + seconds;

      let deductionSeconds: number;
      if (percentage === 0) {
        deductionSeconds = totalSeconds;
      } else {
        deductionSeconds = Math.floor(
          (totalSeconds * (100 - percentage)) / 100
        );
      }

      const deductionDays = Math.floor(deductionSeconds / (24 * 3600));
      const deductionHours = Math.floor(
        (deductionSeconds % (24 * 3600)) / 3600
      );
      const deductionMinutes = Math.floor((deductionSeconds % 3600) / 60);
      const remainingSeconds = deductionSeconds % 60;

      return `${deductionDays.toString().padStart(2, "0")}d ${deductionHours
        .toString()
        .padStart(2, "0")}:${deductionMinutes
        .toString()
        .padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
    },
    []
  );

  const checkForConflicts = useCallback(
    (activities: PortActivity[], portId: string) => {
      const portActivities = activities
        .filter(
          (a) =>
            a.portId === portId && a.fromDateTime && !a.isNew && !a.isCloned
        )
        .sort(
          (a, b) =>
            new Date(a.fromDateTime!).getTime() -
            new Date(b.fromDateTime!).getTime()
        );

      const conflicts: Record<string, boolean> = {};

      for (let i = 0; i < portActivities.length - 1; i++) {
        const current = portActivities[i];
        const next = portActivities[i + 1];

        if (current.fromDateTime && next.fromDateTime) {
          const currentFrom = new Date(current.fromDateTime);
          const nextFrom = new Date(next.fromDateTime);

          const timeDiff = nextFrom.getTime() - currentFrom.getTime();
          if (timeDiff < 60000) {
            // کمتر از 1 دقیقه
            conflicts[current.id] = true;
            conflicts[next.id] = true;
          }
        }
      }

      return conflicts;
    },
    []
  );

  const processedPortActivities = useMemo(() => {
    const activitiesByPort = shippingData.portActivities.reduce(
      (acc, activity) => {
        if (!acc[activity.portId]) {
          acc[activity.portId] = [];
        }
        acc[activity.portId].push(activity);
        return acc;
      },
      {} as Record<string, PortActivity[]>
    );

    const processedActivities: PortActivity[] = [];

    Object.entries(activitiesByPort).forEach(([portId, activities]) => {
      const clonedActivities = activities.filter((a) => a.isCloned);
      const newActivities = activities.filter((a) => a.isNew);
      const existingActivities = activities.filter(
        (a) => !a.isNew && !a.isCloned && a.fromDateTime
      );

      const sortedExisting = existingActivities.sort((a, b) => {
        const dateA = new Date(a.fromDateTime!);
        const dateB = new Date(b.fromDateTime!);
        return dateA.getTime() - dateB.getTime();
      });

      const conflicts = checkForConflicts(shippingData.portActivities, portId);

      const processedExisting = sortedExisting.map((activity, index) => {
        const fromDate = new Date(activity.fromDateTime!);
        const day = fromDate.toLocaleDateString("en-US", { weekday: "long" });

        const isLastActivity = index === sortedExisting.length - 1;
        const nextActivity = sortedExisting[index + 1];

        let calculatedToDateTime: string | null | Date = null;

        if (!isLastActivity && nextActivity && nextActivity.fromDateTime) {
          calculatedToDateTime = nextActivity.fromDateTime;
        }

        let duration = "00d 00:00:00";
        let deductions = "00d 00:00:00";

        if (calculatedToDateTime) {
          duration = calculateDuration(
            activity.fromDateTime,
            calculatedToDateTime
          );
          deductions = calculateDeduction(duration, activity.percentage);
        }
        const actions = {
          edit: true,
          delete: true,
          clone: index > 0,
        };

        return {
          ...activity,
          day,
          toDateTime: calculatedToDateTime,
          duration,
          deductions,
          isNew: false,
          isCloned: false,
          isHighlighted: conflicts[activity.id] || false,
          needsAdjustment: conflicts[activity.id] || false,
          actions,
        };
      });

      const processedCloned = clonedActivities
        .sort((a, b) => {
          if (!a.fromDateTime || !b.fromDateTime) return 0;
          return (
            new Date(a.fromDateTime).getTime() -
            new Date(b.fromDateTime).getTime()
          );
        })
        .map((activity) => ({
          ...activity,
          day: activity.fromDateTime
            ? new Date(activity.fromDateTime).toLocaleDateString("en-US", {
                weekday: "long",
              })
            : "",
          toDateTime: activity.toDateTime || null,
          duration: activity.duration || "00d 00:00:00",
          deductions: activity.deductions || "00d 00:00:00",
          isHighlighted: false,
          needsAdjustment: false,
          actions: {
            edit: true,
            delete: true,
            clone: true,
          },
        }));

      const processedNew = newActivities.map((activity) => ({
        ...activity,
        day: activity.fromDateTime
          ? new Date(activity.fromDateTime).toLocaleDateString("en-US", {
              weekday: "long",
            })
          : "",
        toDateTime: null,
        duration: "00d 00:00:00",
        deductions: "00d 00:00:00",
        isHighlighted: false,
        needsAdjustment: false,
        actions: {
          edit: true,
          delete: true,
          clone: false,
        },
      }));

      processedActivities.push(
        ...processedCloned,
        ...processedExisting,
        ...processedNew
      );
    });

    return processedActivities;
  }, [
    shippingData.portActivities,
    calculateDuration,
    calculateDeduction,
    checkForConflicts,
  ]);

  const showSnackbar = useCallback(
    (
      message: string,
      severity: "success" | "error" | "warning" | "info" = "info"
    ) => {
      setSnackbar({ open: true, message, severity });
    },
    []
  );

  const handleCloseSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const handleAddActivity = useCallback(
    (newActivity: Omit<PortActivity, "id">) => {
      const now = new Date();
      now.setSeconds(0, 0);

      const existingActivities = shippingData.portActivities
        .filter(
          (a) =>
            a.portId === newActivity.portId &&
            !a.isNew &&
            !a.isCloned &&
            a.fromDateTime
        )
        .sort((a, b) => {
          const dateA = new Date(a.fromDateTime!);
          const dateB = new Date(b.fromDateTime!);
          return dateB.getTime() - dateA.getTime();
        });

      const hasExistingActivities = existingActivities.length > 0;
      const lastExistingActivity = hasExistingActivities
        ? existingActivities[0]
        : null;

      const fromDateTime = now.toISOString();
      const day = now.toLocaleDateString("en-US", { weekday: "long" });

      const activityWithId: PortActivity = {
        ...newActivity,
        id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        fromDateTime,
        toDateTime: null,
        duration: "00d 00:00:00",
        deductions: "00d 00:00:00",
        day,
        actions: {
          edit: true,
          delete: true,
          clone: false,
        },
        isNew: false,
        isCloned: false,
        isHighlighted: false,
        needsAdjustment: false,
      };

      setShippingData((prev) => {
        let updatedActivities = [...prev.portActivities];

        if (hasExistingActivities && lastExistingActivity) {
          updatedActivities = updatedActivities.map((activity) =>
            activity.id === lastExistingActivity.id
              ? {
                  ...activity,
                  toDateTime: fromDateTime,
                }
              : activity
          );
        }

        updatedActivities.push(activityWithId);

        return {
          ...prev,
          portActivities: updatedActivities,
          ports: prev.ports.map((port) =>
            port.id === newActivity.portId
              ? { ...port, totalActivities: port.totalActivities + 1 }
              : port
          ),
        };
      });

      const message = hasExistingActivities
        ? "✨ New activity added! Previous activity updated."
        : "✨ First activity added successfully!";
      showSnackbar(message, "success");
    },
    [shippingData.portActivities, showSnackbar]
  );

  const handleEditActivity = useCallback(
    (activityId: string, updates: Partial<PortActivity>) => {
      setShippingData((prev) => ({
        ...prev,
        portActivities: prev.portActivities.map((activity) =>
          activity.id === activityId
            ? {
                ...activity,
                ...updates,
                isNew: updates.fromDateTime ? false : activity.isNew,
                isCloned: updates.fromDateTime ? false : activity.isCloned,
              }
            : activity
        ),
      }));

      if (
        updates.fromDateTime ||
        updates.activityType ||
        updates.percentage !== undefined
      ) {
        showSnackbar("📝 Activity updated successfully!", "success");
      }
    },
    [showSnackbar]
  );

  const handleDeleteActivity = useCallback(
    (activityId: string) => {
      const activity = processedPortActivities.find((a) => a.id === activityId);
      if (!activity) return;

      setDeleteDialog({
        open: true,
        activityId,
        activityType: activity.activityType,
      });
    },
    [processedPortActivities]
  );

  const confirmDelete = useCallback(() => {
    if (!deleteDialog.activityId) return;

    const activityToDelete = processedPortActivities.find(
      (a) => a.id === deleteDialog.activityId
    );

    if (activityToDelete) {
      const portActivities = processedPortActivities
        .filter(
          (a) =>
            a.portId === activityToDelete.portId &&
            !a.isNew &&
            !a.isCloned &&
            a.fromDateTime &&
            a.id !== activityToDelete.id
        )
        .sort((a, b) => {
          const dateA = new Date(a.fromDateTime!);
          const dateB = new Date(b.fromDateTime!);
          return dateB.getTime() - dateA.getTime();
        });

      const newLastActivity = portActivities[0];

      setShippingData((prev) => ({
        ...prev,
        portActivities: prev.portActivities
          .filter((activity) => activity.id !== deleteDialog.activityId)
          .map((activity) =>
            newLastActivity && activity.id === newLastActivity.id
              ? { ...activity, toDateTime: null }
              : activity
          ),
        ports: prev.ports.map((port) =>
          port.id === activityToDelete.portId
            ? {
                ...port,
                totalActivities: Math.max(0, port.totalActivities - 1),
              }
            : port
        ),
      }));

      showSnackbar("🗑️ Activity deleted successfully!", "success");
    }

    setDeleteDialog({ open: false, activityId: null, activityType: "" });
  }, [deleteDialog.activityId, processedPortActivities, showSnackbar]);

  const cancelDelete = useCallback(() => {
    setDeleteDialog({ open: false, activityId: null, activityType: "" });
  }, []);

  const handleCloneActivity = useCallback(
    (originalActivityId: string) => {
      const originalActivity = shippingData.portActivities.find(
        (activity) => activity.id === originalActivityId
      );

      if (!originalActivity) return;

      const clonedActivity: PortActivity = {
        ...originalActivity,
        id: `cloned_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isCloned: true,
        isNew: false,
        isHighlighted: false,
        needsAdjustment: false,

        actions: {
          edit: true,
          delete: true,
          clone: true,
        },
      };

      setShippingData((prev) => ({
        ...prev,

        portActivities: [clonedActivity, ...prev.portActivities],
        ports: prev.ports.map((port) =>
          port.id === originalActivity.portId
            ? { ...port, totalActivities: port.totalActivities + 1 }
            : port
        ),
      }));

      showSnackbar(
        "🔄 Activity cloned successfully and added to top!",
        "success"
      );
    },
    [shippingData.portActivities, showSnackbar]
  );

  const handleAdjustActivity = useCallback(
    (activityId: string) => {
      const activity = processedPortActivities.find((a) => a.id === activityId);
      if (!activity) return;

      const portActivities = processedPortActivities
        .filter(
          (a) =>
            a.portId === activity.portId &&
            a.id !== activityId &&
            a.fromDateTime &&
            !a.isNew &&
            !a.isCloned
        )
        .sort((a, b) => {
          const dateA = new Date(a.fromDateTime!);
          const dateB = new Date(b.fromDateTime!);
          return dateA.getTime() - dateB.getTime();
        });

      let newFromDateTime: Date;

      if (portActivities.length === 0) {
        newFromDateTime = new Date();
      } else {
        const lastActivity = portActivities[portActivities.length - 1];
        const lastDate = new Date(lastActivity.fromDateTime!);
        newFromDateTime = new Date(lastDate.getTime() + 60000);
      }

      newFromDateTime.setSeconds(0, 0);

      handleEditActivity(activityId, {
        fromDateTime: newFromDateTime.toISOString(),
        day: newFromDateTime.toLocaleDateString("en-US", { weekday: "long" }),
        isHighlighted: false,
        needsAdjustment: false,
        isNew: false,
        isCloned: false,
      });

      showSnackbar(
        "🔧 Activity time adjusted to next available slot!",
        "success"
      );
    },
    [processedPortActivities, handleEditActivity, showSnackbar]
  );

  return (
    <>
      <PortsList
        ports={shippingData.ports}
        portActivities={processedPortActivities}
        isLoading={isLoading}
        onAddActivity={handleAddActivity}
        onEditActivity={handleEditActivity}
        onDeleteActivity={handleDeleteActivity}
        onCloneActivity={handleCloneActivity}
        onAdjustActivity={handleAdjustActivity}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ minWidth: 300 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={deleteDialog.open}
        onClose={cancelDelete}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center" }}>
          ⚠️ Sure to delete?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this{" "}
            <strong>{deleteDialog.activityType}</strong> activity? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
          <Button onClick={cancelDelete} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Ok
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
