"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Edit,
  Trash2,
  Plus,
  CheckSquare,
  MessageSquare,
} from "lucide-react";
import { calcularDuracion } from "@/formulas";
import { ESTADO_LABELS, PROPIETARIO_LABELS } from "@/constants/valuelists";
import { Button } from "@/components/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card";
import { Badge } from "@/components/badge";
import { Input } from "@/components/input";
import { Textarea } from "@/components/textarea";
import { Label } from "@/components/label";
import { LoadingSpinner } from "@/components/states";
import { cn } from "@/lib/utils";
import type { EstadoValue, PropietarioValue } from "@/constants/valuelists";

interface TemaItem {
  id: string;
  asunto: string;
  texto: string | null;
  created_at: string;
}

interface ElementosAccioneItem {
  id: string;
  estado: EstadoValue;
  fecha_vencimiento: string | null;
  asunto: string;
  propietario: PropietarioValue;
  descripcion: string | null;
  created_at: string;
}

interface ReunioneDetail {
  id: string;
  titulo: string;
  ubicacion: string;
  fecha: string;
  hora_inicio: string | null;
  hora_fin: string | null;
  nota: string | null;
  created_by: string;
  created_at: string;
  temas: TemaItem[];
  elementos_accion: ElementosAccioneItem[];
}

export default function ReunionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<ReunioneDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTema, setNewTema] = useState({ asunto: "", texto: "" });
  const [newAccion, setNewAccion] = useState({
    asunto: "",
    descripcion: "",
    estado: "PENDIENTE" as EstadoValue,
    propietario: "ADRIAN" as PropietarioValue,
    fecha_vencimiento: "",
  });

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

  const handleDeleteTema = async (temaId: string) => {
    await fetch(`/api/temas/${temaId}`, { method: "DELETE" });
    fetchDetalle();
  };

  const handleAddTema = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/reuniones/${id}/temas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTema),
    });
    setNewTema({ asunto: "", texto: "" });
    fetchDetalle();
  };

  const handleDeleteAccion = async (itemId: string) => {
    await fetch(`/api/action-items/${itemId}`, { method: "DELETE" });
    fetchDetalle();
  };

  const handleAddAccion = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/reuniones/${id}/action-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAccion),
    });
    setNewAccion({ asunto: "", descripcion: "", estado: "PENDIENTE", propietario: "ADRIAN", fecha_vencimiento: "" });
    fetchDetalle();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container py-8">
        <div className="p-4 border border-red-200 bg-red-50 rounded-lg text-red-700">
          {error ?? "Sin datos"}
        </div>
      </div>
    );
  }

  const duracion = calcularDuracion(data.hora_inicio, data.hora_fin);
  const fechaFormateada = new Date(data.fecha).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="container py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="font-semibold">Detalles</h1>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push(`/reuniones/${id}/edit`)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        {/* Main Info Card */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold">{data.titulo}</h2>

            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {fechaFormateada}
              </div>

              {data.ubicacion && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {data.ubicacion}
                </div>
              )}

              {data.hora_inicio && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {data.hora_inicio}
                  {data.hora_fin && ` → ${data.hora_fin}`}
                  {duracion.valor && duracion.valor !== "INVÁLIDA" && (
                    <Badge variant="secondary" className="ml-2">{duracion.valor}</Badge>
                  )}
                </div>
              )}
            </div>

            {data.nota && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-start gap-2">
                  <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <p className="text-sm whitespace-pre-wrap">{data.nota}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Temas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Temas ({data.temas.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.temas.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No hay temas</p>
              ) : (
                <div className="space-y-3">
                  {data.temas.map((t) => (
                    <div key={t.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <span className="font-medium">{t.asunto}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteTema(t.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {t.texto && <p className="text-sm text-muted-foreground mt-1">{t.texto}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Add Tema Form */}
              <form onSubmit={handleAddTema} className="space-y-3 pt-4 border-t">
                <Input
                  placeholder="Nuevo tema..."
                  value={newTema.asunto}
                  onChange={(e) => setNewTema((t) => ({ ...t, asunto: e.target.value }))}
                />
                <Textarea
                  placeholder="Descripción (opcional)"
                  rows={2}
                  value={newTema.texto}
                  onChange={(e) => setNewTema((t) => ({ ...t, texto: e.target.value }))}
                />
                <Button type="submit" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir tema
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5" />
                Action Items ({data.elementos_accion.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.elementos_accion.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No hay action items</p>
              ) : (
                <div className="space-y-3">
                  {data.elementos_accion.map((item) => (
                    <div key={item.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <span className="font-medium">{item.asunto}</span>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Badge
                              variant={
                                item.estado === "COMPLETADO" ? "success" :
                                item.estado === "EN_PROGRESO" ? "info" :
                                item.estado === "CANCELADO" ? "secondary" : "warning"
                              }
                            >
                              {ESTADO_LABELS[item.estado]}
                            </Badge>
                            <Badge variant="secondary">{PROPIETARIO_LABELS[item.propietario]}</Badge>
                            {item.fecha_vencimiento && (
                              <Badge variant="outline">
                                <Clock className="h-3 w-3 mr-1" />
                                {new Date(item.fecha_vencimiento).toLocaleDateString("es-ES")}
                              </Badge>
                            )}
                          </div>
                          {item.descripcion && (
                            <p className="text-sm text-muted-foreground mt-2">{item.descripcion}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteAccion(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Action Item Form */}
              <form onSubmit={handleAddAccion} className="space-y-3 pt-4 border-t">
                <Input
                  placeholder="Nuevo action item..."
                  value={newAccion.asunto}
                  onChange={(e) => setNewAccion((a) => ({ ...a, asunto: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={newAccion.estado}
                    onChange={(e) => setNewAccion((a) => ({ ...a, estado: e.target.value as EstadoValue }))}
                  >
                    {Object.entries(ESTADO_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={newAccion.propietario}
                    onChange={(e) => setNewAccion((a) => ({ ...a, propietario: e.target.value as PropietarioValue }))}
                  >
                    {Object.entries(PROPIETARIO_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </div>
                <Input
                  type="date"
                  placeholder="Fecha vencimiento"
                  value={newAccion.fecha_vencimiento}
                  onChange={(e) => setNewAccion((a) => ({ ...a, fecha_vencimiento: e.target.value }))}
                />
                <Textarea
                  placeholder="Descripción (opcional)"
                  rows={2}
                  value={newAccion.descripcion}
                  onChange={(e) => setNewAccion((a) => ({ ...a, descripcion: e.target.value }))}
                />
                <Button type="submit" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir action item
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
