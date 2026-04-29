"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ReunionesForm } from "@/components/ReunionesForm";
import type { ReunioneFormData } from "@/components/ReunionesForm";
import { LoadingSpinner, ErrorMessage } from "@/components/ui";

export default function EditarReunionPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [initial, setInitial] = useState<Partial<ReunioneFormData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/reuniones/${id}`)
      .then((r) => r.json())
      .then((json) => {
        const d = json.data;
        setInitial({
          titulo: d.titulo,
          ubicacion: d.ubicacion,
          fecha: d.fecha.slice(0, 10),
          hora_inicio: d.hora_inicio ?? "",
          hora_fin: d.hora_fin ?? "",
          nota: d.nota ?? "",
        });
      })
      .catch(() => setError("Error cargando reunión"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (form: ReunioneFormData) => {
    const res = await fetch(`/api/reuniones/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Error actualizando");
      return;
    }
    router.push(`/reuniones/${id}`);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <main className="container py-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Editar reunión</h1>
        <button onClick={() => router.back()} className="text-sm text-muted-foreground hover:underline">
          Cancelar
        </button>
      </div>
      {error && <ErrorMessage message={error} />}
      {initial && (
        <div className="max-w-lg border rounded p-4">
          <ReunionesForm initial={initial} onSubmit={handleSubmit} submitLabel="Guardar cambios" />
        </div>
      )}
    </main>
  );
}
