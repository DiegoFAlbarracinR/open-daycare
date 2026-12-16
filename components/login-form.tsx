"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "@/app/login/actions";
import { staffLogin } from "@/lib/auth-data";

export function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await loginAction(formData);
      if (!result.success) {
        setError(result.error);
      } else {
        router.push("/");
        router.refresh();
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-0">
      <div className="mb-[9px] text-[12px] font-bold tracking-[0.7px] text-muted">
        EMAIL
      </div>
      <input
        type="email"
        name="email"
        defaultValue={staffLogin.email}
        className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none disabled:opacity-60"
        disabled={isPending}
      />
      <div className="mb-2 text-[12px] font-bold tracking-[0.7px] text-muted">
        CONTRASEÑA
      </div>
      <input
        type="password"
        name="password"
        placeholder="••••••••"
        className="mb-[10px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-ink placeholder:text-[#B6A99B] focus:outline-none disabled:opacity-60"
        disabled={isPending}
      />
      <div className="mb-5 text-right">
        <span className="cursor-pointer text-[13.5px] font-bold text-coral-deep">
          ¿Olvidaste tu contraseña?
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="block w-full rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[15px] py-[15px] text-center text-[16px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)] disabled:opacity-60"
      >
        {isPending ? "Ingresando..." : "Iniciar sesión"}
      </button>

      <p className="mb-0 mt-6 text-center text-[14.5px] text-muted">
        ¿Te invitó la guardería?{" "}
        <Link
          href="/activar-cuenta"
          className="font-extrabold text-coral-deep"
        >
          Activá tu cuenta
        </Link>
      </p>
    </form>
  );
}
