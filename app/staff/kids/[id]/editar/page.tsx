"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { updateChild } from "../../actions";
import { createClient } from "@/utils/supabase/client";
import type { RoomFromDB } from "@/lib/children-types";
import { getAllergyLabel } from "@/lib/children-helpers";

export default function EditarNinoPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [state, formAction] = useActionState(
    (prev: unknown, formData: FormData) => updateChildAction(id, formData),
    null
  );
  const [rooms, setRooms] = useState<RoomFromDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<{
    full_name: string;
    birth_date: string;
    room_id: string;
    allergy_tags: string[] | null;
    medical_notes: string | null;
  } | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      const [roomsRes, childRes] = await Promise.all([
        supabase.from("rooms").select("*").order("name"),
        supabase.from("children").select("*, rooms(name)").eq("id", id).single(),
      ]);
      if (roomsRes.data) setRooms(roomsRes.data);
      if (childRes.data) {
        setFormData(childRes.data);
      } else {
        router.push("/staff/kids");
      }
      setLoading(false);
    }
    loadData();
  }, [id, supabase, router]);

  if (loading || !formData) {
    return (
      <div className="flex min-h-screen items-start justify-center bg-cream p-[40px_24px]">
        <div className="text-[15px] text-muted-soft">Cargando...</div>
      </div>
    );
  }

  const allergyInput = formData.allergy_tags
    ? formData.allergy_tags.map(getAllergyLabel).join(", ")
    : "";

  return (
    <div className="flex min-h-screen items-start justify-center bg-cream p-[40px_24px]">
      <div className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
          <Link href={`/staff/kids/${id}`} className="text-[15px] font-bold text-muted">
            Cancelar
          </Link>
          <span className="font-display text-[18px] font-semibold text-ink">
            Editar niño
          </span>
          <button
            form="edit-child-form"
            type="submit"
            className="text-[15px] font-extrabold text-coral-strong"
          >
            Guardar
          </button>
        </div>
        <form id="edit-child-form" action={formAction} className="px-[26px] py-6">
          {state?.error && (
            <div className="mb-4 rounded-[12px] bg-[#FBDAD6] p-3 text-[14px] text-[#C5413A]">
              {state.error}
            </div>
          )}
          <input type="hidden" name="id" value={id} />
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOMBRE COMPLETO
          </div>
          <input
            name="full_name"
            defaultValue={formData.full_name}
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
                defaultValue={formData.birth_date}
                className="w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
                SALA
              </div>
              <select
                name="room_id"
                defaultValue={formData.room_id}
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
            defaultValue={allergyInput}
            placeholder="Ej. Maní, Lactosa"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
          <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-muted">
            NOTAS MÉDICAS
          </div>
          <textarea
            name="medical_notes"
            defaultValue={formData.medical_notes || ""}
            placeholder="Indicaciones, medicación, contactos…"
            className="min-h-[90px] w-full resize-y rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[13px] text-[15px] leading-[1.5] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}

async function updateChildAction(id: string, formData: FormData) {
  const result = await updateChild(id, formData);
  if (result?.error) {
    return { error: result.error };
  }
  return null;
}
