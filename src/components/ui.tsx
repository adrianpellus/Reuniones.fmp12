"use client";

import React from "react";

export function LoadingSpinner({ label = "Cargando..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      <span className="ml-2 text-muted-foreground">{label}</span>
    </div>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="p-4 border border-red-200 bg-red-50 rounded text-red-700 text-sm">
      {message}
    </div>
  );
}

export function EmptyState({ message = "No hay datos" }: { message?: string }) {
  return <p className="text-center text-muted-foreground py-8">{message}</p>;
}
