"use client";

import type { Metadata } from "next";
import Link from "next/link";
import { useActionState } from "react";
import { createChild } from "../actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import type { RoomFromDB } from "@/lib/children-types";

export default function NuevoNinoPage() {
  const router = useRouter();
  const [state, formAction] = useActionState(createChildAction, null);
  const [rooms, setRooms] = useState<RoomFromDB[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function loadRooms() {
      const { data } = await supabase.from("rooms").select("*").order("name");
      if (data) setRooms(data);
    }
    loadRooms();
  }, [supabase]);

  return (
    <div className="flex min-h-screen items-start justify-center bg-cream p-[40px_24px]">
      <div className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
          <Link href="/kids" className="text-[15px] font-bold text-muted">
            Cancelar
          </Link>
          <span className="font-display text-[18px] font-semibold text-ink">
            Agregar niño
          </span>
          <button
            form="add-child-form"
            type="submit"
            className="text-[15px] font-extrabold text-coral-strong"
          >
            Guardar
          </button>
        </div>
        <form id="add-child-form" action={formAction} className="px-[26px] py-6">
          {state?.error && (
            <div className="mb-4 rounded-[12px] bg-[#FBDAD6] p-3 text-[14px] text-[#C5413A]">
              {state.error}
            </div>
          )}
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOMBRE COMPLETO
          </div>
          <input
            name="full_name"
            placeholder="Ej. Martina López"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
          <div className="mb-[18px] flex gap-[14px]">
            <div className="flex-1">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
                FECHA DE NACIMIENTO
              </div>
              <input
                name="birth_date"
                type="date"
                className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
                SALA
              </div>
              <select
                name="room_id"
                className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] font-bold text-ink focus:outline-none"
              >
                <option value="">Seleccionar sala</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            ALERGIAS (ETIQUETAS)
          </div>
          <input
            name="allergies"
            placeholder="Ej. Maní, Lactosa"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOTAS MÉDICAS
          </div>
          <textarea
            name="medical_notes"
            placeholder="Indicaciones, medicación, contactos…"
            className="min-h-[90px] w-full resize-y rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] leading-[1.5] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}

async function createChildAction(prev: unknown, formData: FormData) {
  const result = await createChild(formData);
  if (result?.error) {
    return { error: result.error };
  }
  return null;
}
