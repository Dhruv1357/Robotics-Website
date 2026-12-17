"use client";

import * as React from "react";
import { ErrorState } from "@/components/layout/ErrorState";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      title="Unable to load lab workspace"
      description={
        error.message ||
        "A server or database error occurred while loading this view."
      }
      onRetry={reset}
    />
  );
}
