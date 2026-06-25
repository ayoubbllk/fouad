"use client";

import Button from "@/components/ui/Button";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <h1 className="font-display font-bold text-2xl text-ink">
        Une erreur est survenue
      </h1>
      <p className="text-sm font-sans text-muted mt-2 max-w-md">
        Le chargement de la page a échoué. Veuillez réessayer.
      </p>
      <div className="flex gap-3 mt-6">
        <Button variant="primary" onClick={reset}>
          Réessayer
        </Button>
        <Button variant="outline" onClick={() => (window.location.href = "/")}>
          Accueil
        </Button>
      </div>
    </div>
  );
}
