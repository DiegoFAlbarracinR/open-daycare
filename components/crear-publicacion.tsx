"use client";

import { useState, useRef } from "react";
import { createPostAction } from "@/app/actions";
import { POST_TYPE_LABELS } from "@/lib/feed-data";

type PostType = "meal" | "nap" | "activity" | "achievement" | "photo" | "announcement";
type Recipient = "Mateo" | "Sofía" | "Benjamín" | "Toda la sala";

const types: { value: PostType; label: string; color: string }[] = [
  { value: "meal", label: "Comida", color: "bg-[#9A7B1E] text-white" },
  { value: "nap", label: "Siesta", color: "bg-[#E7DCF6] text-[#7B5FC0]" },
  { value: "activity", label: "Actividad", color: "bg-[#2E89A6] text-white" },
  { value: "achievement", label: "Logro", color: "bg-[#CFEBD8] text-[#3E9B6C]" },
  { value: "photo", label: "Foto", color: "bg-[#FBD8CC] text-[#D9684A]" },
  { value: "announcement", label: "Anuncio", color: "bg-[#CCD8F4] text-[#4E72C8]" },
];

const recipientsList: {
  name: Recipient;
  initial?: string;
  circle?: string;
}[] = [
  { name: "Mateo", initial: "M", circle: "bg-[#A9D9E8] text-[#1F7A93]" },
  { name: "Sofía", initial: "S", circle: "bg-[#F4B8CC] text-[#C44A7A]" },
  { name: "Benjamín", initial: "B", circle: "bg-[#B9DEC4] text-[#3E8B62]" },
];

export function CrearPublicacion() {
  const [open, setOpen] = useState(false);
  const [recipient, setRecipient] = useState<Recipient>("Mateo");
  const [body, setBody] = useState("");
  const [selectedType, setSelectedType] = useState<PostType | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setRecipient("Mateo");
    setBody("");
    setSelectedType(null);
    setPhoto(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeModal = () => {
    resetForm();
    setOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const url = URL.createObjectURL(file);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async () => {
    if (!body.trim()) {
      alert("Escribí una descripción antes de publicar.");
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    formData.append("body", body);
    formData.append("type", selectedType || "activity");
    formData.append("recipient", recipient);
    if (photo) {
      formData.append("photo", photo);
    }

    const result = await createPostAction(formData);

    setSubmitting(false);

    if (result.error) {
      alert(result.error);
    } else {
      closeModal();
    }
  };

  const labelClass =
    "mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-muted";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          resetForm();
          setOpen(true);
        }}
        className="mb-[18px] flex w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] py-3 text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)]"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nueva publicación
      </button>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-cream">
          <div className="flex min-h-full items-start justify-center p-[40px_24px]">
            <div className="w-full max-w-[580px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
              <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-[15px] font-bold text-muted"
                >
                  Cancelar
                </button>
                <span className="font-display text-[18px] font-semibold text-ink">
                  Nueva publicación
                </span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`text-[15px] font-extrabold ${
                    submitting ? "text-muted" : "text-coral-strong"
                  }`}
                >
                  {submitting ? "Publicando..." : "Publicar"}
                </button>
              </div>

              <div className="px-[26px] py-6">
                <span className={labelClass}>PARA</span>
                <div className="mb-[22px] flex flex-wrap gap-[9px]">
                  {recipientsList.map((person) => (
                    <button
                      key={person.name}
                      type="button"
                      onClick={() => setRecipient(person.name)}
                      className={`flex items-center gap-2 rounded-full border-[1.5px] py-[6px] pl-[6px] pr-[14px] text-[14px] font-bold ${
                        recipient === person.name
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-surface text-[#6E6359]"
                      }`}
                    >
                      {person.circle && person.initial && (
                        <span
                          className={`flex h-[26px] w-[26px] items-center justify-center rounded-full font-display text-[13px] font-semibold ${person.circle}`}
                        >
                          {person.initial}
                        </span>
                      )}
                      {person.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRecipient("Toda la sala")}
                    className={`rounded-full border-[1.5px] px-4 py-[6px] text-[14px] font-bold ${
                      recipient === "Toda la sala"
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-surface text-[#6E6359]"
                    }`}
                  >
                    Toda la sala
                  </button>
                </div>

                <span className={labelClass}>TIPO</span>
                <div className="mb-[22px] flex flex-wrap gap-[9px]">
                  {types.map((type) => {
                    const isActive = selectedType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() =>
                          setSelectedType(
                            isActive ? null : type.value
                          )
                        }
                        className={`rounded-full px-4 py-2 text-[13.5px] font-extrabold ${type.color} ${
                          isActive ? "ring-2 ring-[#3F362E] ring-offset-1" : ""
                        }`}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>

                <span className={labelClass}>DESCRIPCIÓN</span>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Contá cómo le fue hoy…"
                  className="mb-[22px] min-h-[120px] w-full resize-y rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] leading-[1.5] text-ink placeholder:text-[#B6A99B] focus:outline-none"
                />

                <span className={labelClass}>FOTOS</span>
                <div className="flex gap-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="h-24 w-24 rounded-[14px] object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-[14px] border border-line bg-[#F4ECE1] text-[#CBB89F]">
                      <svg
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="9" cy="9" r="2" />
                        <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
                      </svg>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-24 w-24 flex-col items-center justify-center gap-[6px] rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#C5503A"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className="text-[12px]">Agregar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
