import LoginForm from "./login-form";

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-emerald-700">Listador de Productos</h1>
        <p className="mb-6 text-sm text-slate-500">Inicia sesión para continuar</p>
        <LoginForm />
      </div>
    </main>
  );
}
