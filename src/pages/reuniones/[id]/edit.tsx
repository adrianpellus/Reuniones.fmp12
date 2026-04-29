"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/card";
import { Input } from "@/components/input";
import { Textarea } from "@/components/textarea";
import { Label } from "@/components/label";
import { LoadingSpinner } from "@/components/states";

export interface ReunioneFormData {
  titulo: string;
  ubicacion: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  nota: string;
}

export default function EditarReunionPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [initial, setInitial] = useState<Partial<ReunioneFormData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ReunioneFormData>({
    titulo: "",
    ubicacion: "",
    fecha: "",
    hora_inicio: "",
    hora_fin: "",
    nota: "",
  });

  useEffect(() => {
    fetch(`/api/reuniones/${id}`)
      .then((r) => r.json())
      .then((json) => {
        const d = json.data;
        const newForm = {
          titulo: d.titulo,
          ubicacion: d.ubicacion ?? "",
          fecha: d.fecha.slice(0, 10),
          hora_inicio: d.hora_inicio ?? "",
          hora_fin: d.hora_fin ?? "",
          nota: d.nota ?? "",
        };
        setForm(newForm);
        setInitial(newForm);
      })
      .catch(() => setError("Error cargando reunión"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/reuniones/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Error actualizando");
      router.push(`/reuniones/${id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const set = (k: keyof ReunioneFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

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
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="container py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push(`/reuniones/${id}`)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-semibold">Editar reunión</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Card className="max-w-xl mx-auto">
          <CardHeader>
            <CardTitle>Editar reunión</CardTitle>
            <CardDescription>
              Modifica los datos de la reunión
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título *</Label>
                <Input
                  id="titulo"
                  value={form.titulo}
                  onChange={set("titulo")}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ubicacion">Ubicación</Label>
                <Input
                  id="ubicacion"
                  value={form.ubicacion}
                  onChange={set("ubicacion")}
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fecha">Fecha *</Label>
                  <Input
                    id="fecha"
                    type="date"
                    value={form.fecha}
                    onChange={set("fecha")}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hora_inicio">Hora inicio</Label>
                  <Input
                    id="hora_inicio"
                    type="time"
                    value={form.hora_inicio}
                    onChange={set("hora_inicio")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hora_fin">Hora fin</Label>
                  <Input
                    id="hora_fin"
                    type="time"
                    value={form.hora_fin}
                    onChange={set("hora_fin")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nota">Notas</Label>
                <Textarea
                  id="nota"
                  rows={4}
                  value={form.nota}
                  onChange={set("nota")}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push(`/reuniones/${id}`)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Guardando..." : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Guardar cambios
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
