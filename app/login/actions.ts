"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(_state: string | null, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const { error } = await createClient().auth.signInWithPassword({ email, password });
  if (error) {
    // Sin correo ni contraseña: solo el motivo del rechazo.
    console.error("login", error.status, error.code, error.message);
    if (error.code === "email_not_confirmed") return "El correo de este usuario no está confirmado";
    if (error.code === "invalid_credentials") return "Credenciales inválidas";
    return "No se pudo iniciar sesión. Intenta de nuevo.";
  }

  redirect("/");
}

export async function logout() {
  await createClient().auth.signOut();
  redirect("/login");
}
