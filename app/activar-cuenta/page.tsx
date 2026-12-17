import type { Metadata } from "next";
import Link from "next/link";
import { AuthSunIcon } from "@/components/auth-sun-icon";
import { AuthorizationCheckbox } from "@/components/authorization-checkbox";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { activateAction } from "./actions";

export const metadata: Metadata = {
  title: "OpenDayCare — Activar cuenta",
  description: "Creá tu contraseña para activar tu cuenta de OpenDayCare.",
};

type ActivarCuentaPageProps = {
  searchParams: Promise<{ code?: string; error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
  missing_fields: "Todos los campos son obligatorios.",
  invalid_code: "Código de invitación no válido.",
  already_used: "Esta invitación ya no está vigente.",
  expired: "Esta invitación ha expirado.",
  no_user: "No se pudo crear el usuario.",
};

export default async function ActivarCuentaPage({
  searchParams,
}: ActivarCuentaPageProps) {
  const { code, error: errorParam } = await searchParams;

  if (!code) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] p-10">
        <div className="w-full max-w-[440px] text-center">
          <div className="mb-[22px] flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)] mx-auto">
            <AuthSunIcon size={30} />
          </div>
          <h1 className="m-0 mb-2 font-display text-[32px] font-semibold leading-[1.15] text-ink">
            Código no válido
          </h1>
          <p className="m-0 mb-[26px] text-[15.5px] leading-[1.55] text-muted">
            El enlace de activación no contiene un código válido. Verifica el enlace que recibiste por correo.
          </p>
          <Link href="/login" className="font-extrabold text-coral-deep">
            Ir al login
          </Link>
        </div>
      </div>
    );
  }

  const supabase = createClient(await cookies());

  const { data: invitation, error } = await supabase
    .from("invitations")
    .select("*, children(full_name, rooms(name))")
    .eq("code", code)
    .single();

  if (error || !invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] p-10">
        <div className="w-full max-w-[440px] text-center">
          <div className="mb-[22px] flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)] mx-auto">
            <AuthSunIcon size={30} />
          </div>
          <h1 className="m-0 mb-2 font-display text-[32px] font-semibold leading-[1.15] text-ink">
            Invitación no encontrada
          </h1>
          <p className="m-0 mb-[26px] text-[15.5px] leading-[1.55] text-muted">
            No encontramos una invitación con el código proporcionado. Puede que ya haya sido usada o que haya expirado.
          </p>
          <Link href="/login" className="font-extrabold text-coral-deep">
            Ir al login
          </Link>
        </div>
      </div>
    );
  }

  const childName = invitation.children?.full_name ?? "tu hijo/a";
  const roomName = invitation.children?.rooms?.name ?? "";

  const initial = invitation.full_name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 1);

  const errorMessage = errorParam ? ERROR_MESSAGES[errorParam] || errorParam : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] p-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px] flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] text-white shadow-[0_12px_26px_-10px_rgba(238,129,100,0.65)]">
          <AuthSunIcon size={30} />
        </div>

        <h1 className="m-0 mb-2 font-display text-[32px] font-semibold leading-[1.15] text-ink">
          Bienvenida a OpenDayCare
        </h1>
        <p className="m-0 mb-[26px] text-[15.5px] leading-[1.55] text-muted">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para activar
          la cuenta.
        </p>

        <div className="mb-[22px] flex items-center gap-[14px] rounded-[16px] border-[1.5px] border-[#EADFD0] bg-white p-[14px_16px]">
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#A9D9E8] font-display text-[19px] font-semibold text-[#1F7A93]">
            {initial}
          </div>
          <div>
            <div className="text-[13px] text-muted">Te invitaron a seguir a</div>
            <div className="font-display text-[17px] font-semibold text-ink">
              {childName}{roomName ? ` · Sala ${roomName}` : ""}
            </div>
          </div>
        </div>

        <form action={activateAction}>
          <input type="hidden" name="code" defaultValue={code} />

          <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
            EMAIL
          </div>
          <input
            type="email"
            name="email"
            defaultValue={invitation.email}
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink focus:outline-none"
          />

          <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
            CREAR CONTRASEÑA
          </div>
          <input
            type="password"
            name="password"
            placeholder="Tu contraseña"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />

          <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
            CONFIRMAR CONTRASEÑA
          </div>
          <input
            type="password"
            name="password_confirmation"
            placeholder="Repetí tu contraseña"
            className="mb-6 w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none"
          />

          {errorMessage && (
            <div className="mb-4 rounded-[12px] border border-[#F4A8A0] bg-[#FBDAD6] p-[12px_16px] text-[14px] font-extrabold text-[#C5413A]">
              {errorMessage}
            </div>
          )}

          <AuthorizationCheckbox />

          <button
            type="submit"
            className="block w-full rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[15px] py-[15px] text-center text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] cursor-pointer"
          >
            Activar mi cuenta
          </button>
        </form>

        <p className="mb-0 mt-[22px] text-center text-[14.5px] text-muted">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-extrabold text-coral-deep">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
