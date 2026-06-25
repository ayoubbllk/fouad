"use client";

import { useT } from "@/context/LocaleContext";
import Button from "@/components/ui/Button";
import { ChevronRight, Heart, Lock, MapPin, Package, Settings, User } from "lucide-react";

export default function AccountPage() {
  const dict = useT();

  const menuItems = [
    { icon: Package, label: dict.account.orders, href: "#" },
    { icon: Heart, label: "Favoris", href: "#" },
    { icon: MapPin, label: dict.account.addresses, href: "#" },
    { icon: Settings, label: dict.account.settings, href: "#" },
  ];

  return (
    <div className="px-4 py-6">
      <div className="flex flex-col items-center py-6">
        <div className="w-20 h-20 rounded-full bg-card border-2 border-accent flex items-center justify-center mb-4">
          <User className="w-10 h-10 text-accent" />
        </div>
        <h1 className="font-display font-bold text-xl text-ink">{dict.account.title}</h1>
        <p className="text-sm font-sans text-muted mt-1">{dict.account.guestDesc}</p>
        <Button variant="primary" fullWidth className="mt-6 max-w-xs">
          {dict.account.login}
        </Button>
        <Button variant="outline" fullWidth className="mt-2 max-w-xs">
          {dict.account.register}
        </Button>
      </div>

      <div className="mt-4">
        {menuItems.map(({ icon: Icon, label, href }) => (
          <a
            key={label}
            href={href}
            className="flex items-center gap-4 py-4 border-b border-line btn-press min-h-[44px]"
          >
            <Icon className="w-5 h-5 text-accent" />
            <span className="flex-1 font-sans text-ink text-sm">{label}</span>
            <ChevronRight className="w-4 h-4 text-muted rtl:rotate-180" />
          </a>
        ))}
      </div>

      <div className="mt-8 p-4 bg-card border border-line rounded-xl">
        <div className="flex items-center gap-3">
          <Lock className="w-5 h-5 text-success" />
          <div>
            <p className="font-display font-semibold text-ink text-sm">
              {dict.common.brand}
            </p>
            <p className="text-xs font-sans text-muted mt-0.5">
              {dict.footer.desc.slice(0, 60)}...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
