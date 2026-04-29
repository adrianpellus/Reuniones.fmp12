"use client";

import React from "react";
import { Calendar, Clock, MapPin, MessageSquare, CheckSquare } from "lucide-react";
import { calcularDuracion } from "@/formulas";
import { Card, CardContent } from "@/components/card";
import { Badge } from "@/components/badge";
import { cn } from "@/lib/utils";

export interface ReunioneSummary {
  id: string;
  titulo: string;
  ubicacion: string;
  fecha: string;
  hora_inicio: string | null;
  hora_fin: string | null;
  created_at: string;
  _count: { temas: number; elementos_accion: number };
}

export function ReunionesList({
  reuniones,
  onSelect,
}: {
  reuniones: ReunioneSummary[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-4">
      {reuniones.map((r) => {
        const duracion = calcularDuracion(r.hora_inicio, r.hora_fin);
        const fechaFormateada = new Date(r.fecha).toLocaleDateString("es-ES", {
          weekday: "short",
          day: "numeric",
          month: "short",
        });

        return (
          <Card
            key={r.id}
            className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
            onClick={() => onSelect(r.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                {/* Left: Title & Meta */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate">{r.titulo}</h3>

                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {fechaFormateada}
                    </span>

                    {r.ubicacion && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[150px]">{r.ubicacion}</span>
                      </span>
                    )}

                    {(r.hora_inicio || r.hora_fin) && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {r.hora_inicio}
                        {r.hora_fin && ` → ${r.hora_fin}`}
                        {duracion.valor && duracion.valor !== "INVÁLIDA" && (
                          <span className="text-xs ml-1">({duracion.valor})</span>
                        )}
                      </span>
                    )}
                  </div>

                  {r._count.temas > 0 || r._count.elementos_accion > 0 ? (
                    <div className="flex gap-2 mt-3">
                      {r._count.temas > 0 && (
                        <Badge variant="secondary" className="gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {r._count.temas} tema{r._count.temas !== 1 ? "s" : ""}
                        </Badge>
                      )}
                      {r._count.elementos_accion > 0 && (
                        <Badge
                          variant={
                            r._count.elementos_accion > 0 ? "info" : "secondary"
                          }
                          className="gap-1"
                        >
                          <CheckSquare className="h-3 w-3" />
                          {r._count.elementos_accion} action item
                          {r._count.elementos_accion !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Right: Arrow */}
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
