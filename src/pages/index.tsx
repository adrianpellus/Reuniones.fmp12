"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ReunionesList } from "@/components/ReunionesList";
import { LoadingSpinner, ErrorMessage } from "@/components/ui";
import type { ReunioneSummary } from "@/components/ReunionesList";

export default function ReunionesPage() {
  const router = useRouter();
  const [reuniones, setReuniones] = useState<ReunioneSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReuniones = async () => {
    try {
      const res = await fetch("/api/reuniones");
      if (!res.ok) throw new Error("Error cargando reuniones");
      const json = await res.json();
      setReuniones(json.data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReuniones(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <main className="container py-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Reuniones</h1>
        <button
          onClick={() => router.push("/reuniones/new")}
          className="bg-primary text-primary-foreground px-4 py-2 rounded"
        >
          + Nueva reunión
        </button>
      </div>
      {reuniones.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No hay reuniones. Crea la primera.</p>
      ) : (
        <ReunionesList reuniones={reuniones} onSelect={(id) => router.push(`/reuniones/${id}`)} />
      )}
    </main>
  );
}
