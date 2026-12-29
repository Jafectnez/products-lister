"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-11 w-full bg-emerald-600 hover:bg-emerald-700">
      {pending ? "Iniciando sesión..." : "Iniciar sesión"}
    </Button>
  );
}

// El formulario usa una Server Action: siempre viaja por POST, incluso si se
// envía antes de que cargue el JavaScript.
export default function LoginForm() {
  const [error, action] = useFormState(login, null);

  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Correo</span>
        <Input name="email" type="email" autoComplete="username" required className="h-11" />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Contraseña</span>
        <Input name="password" type="password" autoComplete="current-password" required className="h-11" />
      </label>
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <Submit />
    </form>
  );
}
