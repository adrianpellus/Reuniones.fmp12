"use client";

import React, { useState } from "react";
import { calcularDuracion } from "@/formulas";
import { ESTADO_LABELS, PROPIETARIO_LABELS } from "@/constants/valuelists";
import type { EstadoValue, PropietarioValue } from "@/constants/valuelists";

export interface ReunioneDetail {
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

export interface TemaItem {
  id: string;
  asunto: string;
  texto: string | null;
  created_at: string;
}

export interface ElementosAccioneItem {
  id: string;
  estado: EstadoValue;
  fecha_vencimiento: string | null;
  asunto: string;
  propietario: PropietarioValue;
  descripcion: string | null;
  created_at: string;
}

// ── Temas List ────────────────────────────────────────────────

export function TemasList({
  temas,
  onDelete,
}: {
  temas: TemaItem[];
  onDelete: (id: string) => void;
}) {
  if (temas.length === 0) return <p className="text-sm text-muted-foreground">No hay temas.</p>;
  return (
    <ul className="space-y-2">
      {temas.map((t) => (
        <li key={t.id} className="border rounded p-3">
          <div className="flex justify-between">
            <span className="font-medium">{t.asunto}</span>
            <button onClick={() => onDelete(t.id)} className="text-red-500 text-sm">Eliminar</button>
          </div>
          {t.texto && <p className="mt-1 text-sm text-muted-foreground">{t.texto}</p>}
        </li>
      ))}
    </ul>
  );
}

// ── Temas Form ─────────────────────────────────────────────────

export function TemaForm({ onSubmit }: { onSubmit: (data: { asunto: string; texto: string }) => void }) {
  const [asunto, setAsunto] = useState("");
  const [texto, setTexto] = useState("");

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ asunto, texto });
    setAsunto("");
    setTexto("");
  };

  return (
    <form onSubmit={handle} className="space-y-2 border rounded p-3">
      <input
        className="w-full border rounded px-2 py-1 text-sm"
        placeholder="Asunto del tema"
        value={asunto}
        onChange={(e) => setAsunto(e.target.value)}
        required
      />
      <textarea
        className="w-full border rounded px-2 py-1 text-sm"
        placeholder="Texto (opcional)"
        rows={2}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <button type="submit" className="bg-secondary px-3 py-1 rounded text-sm">Añadir tema</button>
    </form>
  );
}

// ── Elementos de acción List ──────────────────────────────────

export function ElementosAccionList({
  items,
  onDelete,
}: {
  items: ElementosAccioneItem[];
  onDelete: (id: string) => void;
}) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">No hay elementos de acción.</p>;
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="border rounded p-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="font-medium">{item.asunto}</span>
              <div className="flex gap-2 mt-1 text-xs">
                <span className={`px-1.5 py-0.5 rounded ${
                  item.estado === "COMPLETADO" ? "bg-green-100 text-green-800" :
                  item.estado === "EN_PROGRESO" ? "bg-blue-100 text-blue-800" :
                  item.estado === "CANCELADO" ? "bg-gray-100 text-gray-800" :
                  "bg-yellow-100 text-yellow-800"
                }`}>
                  {ESTADO_LABELS[item.estado]}
                </span>
                <span className="text-muted-foreground">👤 {PROPIETARIO_LABELS[item.propietario]}</span>
                {item.fecha_vencimiento && (
                  <span className="text-muted-foreground">📅 {new Date(item.fecha_vencimiento).toLocaleDateString("es-ES")}</span>
                )}
              </div>
            </div>
            <button onClick={() => onDelete(item.id)} className="text-red-500 text-sm">Eliminar</button>
          </div>
          {item.descripcion && <p className="mt-1 text-sm text-muted-foreground">{item.descripcion}</p>}
        </li>
      ))}
    </ul>
  );
}

// ── Elementos de acción Form ─────────────────────────────────

export function ElementosAccionForm({
  onSubmit,
}: {
  onSubmit: (data: {
    estado: EstadoValue;
    fecha_vencimiento: string;
    asunto: string;
    propietario: PropietarioValue;
    descripcion: string;
  }) => void;
}) {
  const [estado, setEstado] = useState<EstadoValue>("PENDIENTE");
  const [fecha_vencimiento, setFecha] = useState("");
  const [asunto, setAsunto] = useState("");
  const [propietario, setPropietario] = useState<PropietarioValue>("ADRIAN");
  const [descripcion, setDescripcion] = useState("");

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ estado, fecha_vencimiento, asunto, propietario, descripcion });
    setAsunto("");
    setDescripcion("");
    setEstado("PENDIENTE");
    setPropietario("ADRIAN");
    setFecha("");
  };

  return (
    <form onSubmit={handle} className="space-y-2 border rounded p-3">
      <input
        className="w-full border rounded px-2 py-1 text-sm"
        placeholder="Asunto"
        value={asunto}
        onChange={(e) => setAsunto(e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <select
          className="border rounded px-2 py-1 text-sm"
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoValue)}
        >
          {Object.entries(ESTADO_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select
          className="border rounded px-2 py-1 text-sm"
          value={propietario}
          onChange={(e) => setPropietario(e.target.value as PropietarioValue)}
        >
          {Object.entries(PROPIETARIO_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>
      <input
        type="date"
        className="w-full border rounded px-2 py-1 text-sm"
        value={fecha_vencimiento}
        onChange={(e) => setFecha(e.target.value)}
      />
      <textarea
        className="w-full border rounded px-2 py-1 text-sm"
        placeholder="Descripción (opcional)"
        rows={2}
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />
      <button type="submit" className="bg-secondary px-3 py-1 rounded text-sm">Añadir elemento</button>
    </form>
  );
}

// ── Reunión Detail View ──────────────────────────────────────

export function ReunionesDetail({
  reunione,
  onBack,
  onEdit,
  onDeleteTema,
  onAddTema,
  onDeleteAccion,
  onAddAccion,
}: {
  reunione: ReunioneDetail;
  onBack: () => void;
  onEdit: () => void;
  onDeleteTema: (id: string) => void;
  onAddTema: (data: { asunto: string; texto: string }) => void;
  onDeleteAccion: (id: string) => void;
  onAddAccion: (data: any) => void;
}) {
  const duracion = calcularDuracion(reunione.hora_inicio, reunione.hora_fin);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:underline">← Volver</button>
        <div className="flex gap-2">
          <button onClick={onEdit} className="text-sm border px-3 py-1 rounded">Editar</button>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold">{reunione.titulo}</h2>
        <p className="text-muted-foreground">{reunione.ubicacion}</p>
        <div className="mt-2 text-sm space-y-1">
          <p>📅 {new Date(reunione.fecha).toLocaleDateString("es-ES", { dateStyle: "full" })}</p>
          {reunione.hora_inicio && <p>🕐 {reunione.hora_inicio} → {reunione.hora_fin ?? "—"}</p>}
          {duracion.valor && <p>⏱ Duración: {duracion.valor}</p>}
        </div>
        {reunione.nota && <p className="mt-2 text-sm italic">{reunione.nota}</p>}
      </div>

      <hr />

      {/* Temas */}
      <section>
        <h3 className="font-semibold mb-2">📋 Temas ({reunione.temas.length})</h3>
        <TemasList temas={reunione.temas} onDelete={onDeleteTema} />
        <div className="mt-3">
          <TemaForm onSubmit={onAddTema} />
        </div>
      </section>

      <hr />

      {/* Elementos de acción */}
      <section>
        <h3 className="font-semibold mb-2">✅ Elementos de acción ({reunione.elementos_accion.length})</h3>
        <ElementosAccionList items={reunione.elementos_accion} onDelete={onDeleteAccion} />
        <div className="mt-3">
          <ElementosAccionForm onSubmit={onAddAccion} />
        </div>
      </section>
    </div>
  );
}
