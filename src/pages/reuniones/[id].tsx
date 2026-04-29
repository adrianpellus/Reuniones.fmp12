"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ReunionesDetail } from "@/components/ReunionesDetail";
import { LoadingSpinner, ErrorMessage } from "@/components/ui";
import type { ReunioneDetail } from "@/components/ReunionesDetail";

export default function ReunionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<ReunioneDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetalle = async () => {
    try {
      const res = await fetch(`/api/reuniones/${id}`);
      if (!res.ok) throw new Error("No encontrada");
      const json = await res.json();
      setData(json.data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDetalle(); }, [id]);

  const handleBack = () => router.push("/reuniones");
  const handleEdit = () => router.push(`/reuniones/${id}/edit`);

  const handleDeleteTema = async (temaId: string) => {
    await fetch(`/api/temas/${temaId}`, { method: "DELETE" });
    fetchDetalle();
  };

  const handleAddTema = async (body: { asunto: string; texto: string }) => {
    await fetch(`/api/reuniones/${id}/temas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchDetalle();
  };

  const handleDeleteAccion = async (itemId: string) => {
    await fetch(`/api/action-items/${itemId}`, { method: "DELETE" });
    fetchDetalle();
  };

  const handleAddAccion = async (body: any) => {
    await fetch(`/api/reuniones/${id}/action-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchDetalle();
  };

  if (loading) return <LoadingSpinner />;
  if (error || !data) return <ErrorMessage message={error ?? "Sin datos"} />;

  return (
    <main className="container py-6">
      <ReunionesDetail
        reunione={data}
        onBack={handleBack}
        onEdit={handleEdit}
        onDeleteTema={handleDeleteTema}
        onAddTema={handleAddTema}
        onDeleteAccion={handleDeleteAccion}
        onAddAccion={handleAddAccion}
      />
    </main>
  );
}
