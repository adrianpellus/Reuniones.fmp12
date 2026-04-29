"use client";

import React, { useState } from "react";

export interface ReunioneFormData {
  titulo: string;
  ubicacion: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  nota: string;
}

export function ReunionesForm({
  initial,
  onSubmit,
  submitLabel = "Guardar",
}: {
  initial?: Partial<ReunioneFormData>;
  onSubmit: (data: ReunioneFormData) => void;
  submitLabel?: string;
}) {
  const [form, setForm] = useState<ReunioneFormData>({
    titulo: initial?.titulo ?? "",
    ubicacion: initial?.ubicacion ?? "",
    fecha: initial?.fecha ?? "",
    hora_inicio: initial?.hora_inicio ?? "",
    hora_fin: initial?.hora_fin ?? "",
    nota: initial?.nota ?? "",
  });

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const set = (k: keyof ReunioneFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={handle} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Título</label>
        <input className="w-full border rounded px-3 py-2" value={form.titulo} onChange={set("titulo")} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Ubicación</label>
        <input className="w-full border rounded px-3 py-2" value={form.ubicacion} onChange={set("ubicacion")} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Fecha</label>
          <input type="date" className="w-full border rounded px-3 py-2" value={form.fecha} onChange={set("fecha")} required />
        </div>
        <div>
          <label className="block text-sm font-medium">Hora inicio</label>
          <input type="time" className="w-full border rounded px-3 py-2" value={form.hora_inicio} onChange={set("hora_inicio")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Hora fin</label>
          <input type="time" className="w-full border rounded px-3 py-2" value={form.hora_fin} onChange={set("hora_fin")} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium">Nota</label>
        <textarea className="w-full border rounded px-3 py-2" rows={3} value={form.nota} onChange={set("nota")} />
      </div>
      <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded">
        {submitLabel}
      </button>
    </form>
  );
}
