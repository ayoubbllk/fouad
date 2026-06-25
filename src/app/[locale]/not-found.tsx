"use client";

import { LocalizedLink, useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";

export default function NotFound() {
  const dict = useT();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <h1 className="font-display font-bold text-4xl text-accent">404</h1>
      <h2 className="font-display font-bold text-xl text-ink mt-2">
        {dict.errors.notFoundTitle}
      </h2>
      <p className="text-sm font-sans text-muted mt-2">{dict.errors.notFoundDesc}</p>
      <LocalizedLink href="/" className="mt-6">
        <Button variant="primary">{dict.common.backHome}</Button>
      </LocalizedLink>
    </div>
  );
}
