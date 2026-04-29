"use client";

import React, { useState } from "react";
import { calcularDuracion } from "@/formulas";
import { ESTADO_LABELS, PROPIETARIO_LABELS } from "@/constants/valuelists";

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
    <div className="space-y-2">
      {reuniones.map((r) => {
        const duracion = calcularDuracion(r.hora_inicio, r.hora_fin);
        return (
          <div
            key={r.id}
            className="border rounded p-4 cursor-pointer hover:bg-muted/50 transition"
            onClick={() => onSelect(r.id)}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{r.titulo}</h3>
                <p className="text-sm text-muted-foreground">{r.ubicacion}</p>
              </div>
              <div className="text-right text-sm">
                <p>{new Date(r.fecha).toLocaleDateString("es-ES")}</p>
                {duracion.valor && (
                  <p className="text-muted-foreground">⏱ {duracion.valor}</p>
                )}
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span>📋 {r._count.temas} temas</span>
              <span>✅ {r._count.elementos_accion} acciones</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
