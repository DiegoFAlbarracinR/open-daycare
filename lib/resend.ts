interface SendInvitationEmailParams {
  email: string;
  fullName: string;
  code: string;
  childName: string;
  daycareName: string;
}

export async function sendInvitationEmail({
  email,
  fullName,
  code,
  childName,
  daycareName,
}: SendInvitationEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { error: "RESEND_API_KEY no configurada" };
  }

  const activationUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/activar-cuenta?code=${code}`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "OpenDayCare <noreply@resend.dev>",
      to: [email],
      subject: `Invitación a ${daycareName} — Vinculación con ${childName}`,
      text: `Hola ${fullName},\n\nTe han invitado a unirte a ${daycareName} como padre/tutor de ${childName}.\n\nTu código de invitación es: ${code}\n\nHaz clic en el siguiente enlace para crear tu cuenta y aceptar la invitación:\n${activationUrl}\n\nEl código expira en 7 días.\n\nSaludos,\nEl equipo de ${daycareName}`,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { error: `Error al enviar correo: ${res.status} ${body}` };
  }

  return { success: true };
}
