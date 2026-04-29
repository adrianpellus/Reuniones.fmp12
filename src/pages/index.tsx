"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Calendar } from "lucide-react";
import { ReunionesList } from "@/components/ReunionesList";
import { Button } from "@/components/ui";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/card";
import { LoadingSpinner } from "@/components/states";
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Reuniones</h1>
                <p className="text-sm text-muted-foreground">Gestión de reuniones y action items</p>
              </div>
            </div>
            <Button onClick={() => router.push("/reuniones/new")}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva reunión
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle>Todas las reuniones</CardTitle>
            <CardDescription>
              {reuniones.length === 0
                ? "No hay reuniones creadas"
                : `${reuniones.length} reunión${reuniones.length !== 1 ? "es" : ""}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reuniones.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">No hay reuniones</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  Crea tu primera reunión para empezar
                </p>
                <Button onClick={() => router.push("/reuniones/new")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear reunión
                </Button>
              </div>
            ) : (
              <ReunionesList
                reuniones={reuniones}
                onSelect={(id) => router.push(`/reuniones/${id}`)}
              />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
