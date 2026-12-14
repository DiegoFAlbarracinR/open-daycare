import type { Metadata } from "next";
import Link from "next/link";
import { AuthSunIcon } from "@/components/auth-sun-icon";
import { AuthorizationCheckbox } from "@/components/authorization-checkbox";
import { invitation } from "@/lib/auth-data";

export const metadata: Metadata = {
  title: "OpenDayCare — Activar cuenta",
  description: "Creá tu contraseña para activar tu cuenta de OpenDayCare.",
};

export default function ActivarCuentaPage() {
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
            {invitation.initial}
          </div>
          <div>
            <div className="text-[13px] text-muted">Te invitaron a seguir a</div>
            <div className="font-display text-[17px] font-semibold text-ink">
              {invitation.child} · {invitation.room}
            </div>
          </div>
        </div>

        <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
          CÓDIGO DE INVITACIÓN
        </div>
        <input
          defaultValue={invitation.code}
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] font-display text-[18px] font-bold tracking-[3px] text-ink focus:outline-none"
        />
        <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
          EMAIL
        </div>
        <input
          type="email"
          defaultValue={invitation.email}
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink focus:outline-none"
        />
        <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
          CREAR CONTRASEÑA
        </div>
        <input
          type="password"
          defaultValue="contraseña"
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#F2A78E] bg-white px-4 py-[14px] text-[15px] text-ink focus:outline-none"
        />

        <AuthorizationCheckbox />

        <Link
          href="/"
          className="block w-full rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[15px] py-[15px] text-center text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
        >
          Activar mi cuenta
        </Link>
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
