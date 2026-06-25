import Button from "@/components/ui/Button";
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <h1 className="font-display font-bold text-2xl text-ink">
        Produit introuvable
      </h1>
      <p className="text-sm font-sans text-muted mt-2">
        Ce produit n&apos;existe pas ou a été retiré du catalogue.
      </p>
      <Link href="/products" className="mt-6 w-full max-w-xs">
        <Button variant="primary" fullWidth>
          Retour au catalogue
        </Button>
      </Link>
    </div>
  );
}
