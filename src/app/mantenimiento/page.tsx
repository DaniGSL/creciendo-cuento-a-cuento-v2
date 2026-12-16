import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "En mantenimiento · Creciendo Cuento a Cuento",
};

export default function MantenimientoPage() {
  return (
    <div className="min-h-screen bg-neutral flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <h1 className="font-display text-3xl italic text-primary-dark mb-8">
          Creciendo Cuento a Cuento
        </h1>
        <div
          className="bg-surface-card rounded-2xl p-8"
          style={{ boxShadow: "var(--shadow-ambient)" }}
        >
          <div className="text-4xl mb-3">🛠️</div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Estamos en mantenimiento
          </h2>
          <p className="text-text-secondary text-sm">
            Estamos preparando una nueva versión de la plataforma. Volveremos
            muy pronto. ¡Gracias por tu paciencia!
          </p>
        </div>
      </div>
    </div>
  );
}
