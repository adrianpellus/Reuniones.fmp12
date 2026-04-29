"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ReunionesForm } from "@/components/ReunionesForm";
import type { ReunioneFormData } from "@/components/ReunionesForm";
import { ErrorMessage } from "@/components/ui";

export default function NuevaReunionPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (form: ReunioneFormData) => {
    const res = await fetch("/api/reuniones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Error creando reunión");
      return;
    }
    const json = await res.json();
    router.push(`/reuniones/${json.data.id}`);
  };

  return (
    <main className="container py-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Nueva reunión</h1>
        <button onClick={() => router.back()} className="text-sm text-muted-foreground hover:underline">
          Cancelar
        </button>
      </div>
      {error && <ErrorMessage message={error} />}
      <div className="max-w-lg border rounded p-4">
        <ReunionesForm onSubmit={handleSubmit} submitLabel="Crear reunión" />
      </div>
    </main>
  );
}
