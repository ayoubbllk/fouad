"use client";

import { useT } from "@/context/LocaleContext";
import { AccordionItem } from "@/components/ui/Accordion";
import { Product } from "@/types/product";

interface ProductAccordionProps {
  product: Product;
}

function SpecTable({
  entries,
  specLabels,
}: {
  entries: [string, string][];
  specLabels: Record<string, string>;
}) {
  return (
    <table className="w-full text-sm font-sans">
      <tbody>
        {entries.map(([key, value], i) => (
          <tr
            key={key}
            className={i % 2 === 0 ? "bg-paper/60" : "bg-transparent"}
          >
            <td className="py-2.5 px-3 text-muted w-2/5 rounded-s-lg">
              {specLabels[key] ?? key}
            </td>
            <td className="py-2.5 px-3 text-ink font-medium">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CompatibilityBadges({ badges }: { badges: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((badge) => (
        <span
          key={badge}
          className="text-xs font-sans px-3 py-1.5 rounded-full border border-line text-ink bg-paper"
        >
          {badge}
        </span>
      ))}
    </div>
  );
}

export default function ProductAccordion({ product }: ProductAccordionProps) {
  const dict = useT();
  const specLabels = dict.productDetail.specLabels as Record<string, string>;
  const specEntries = Object.entries(product.specs).filter(
    ([, v]) => v
  ) as [string, string][];

  return (
    <>
      <div className="md:hidden px-4 py-2">
        <AccordionItem title={dict.productDetail.description} defaultOpen>
          <p>{product.description}</p>
        </AccordionItem>
        <AccordionItem title={dict.productDetail.specs}>
          <SpecTable entries={specEntries} specLabels={specLabels} />
        </AccordionItem>
        <AccordionItem title={dict.productDetail.compatibility}>
          <CompatibilityBadges badges={product.compatibility} />
        </AccordionItem>
      </div>

      <div className="hidden md:grid md:grid-cols-3 gap-5 lg:gap-6">
        <div className="bg-card border border-line rounded-2xl p-6 shadow-lift">
          <h3 className="font-display font-semibold text-ink text-lg mb-4">
            {dict.productDetail.description}
          </h3>
          <p className="text-sm font-sans text-muted leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="bg-card border border-line rounded-2xl p-6 shadow-lift">
          <h3 className="font-display font-semibold text-ink text-lg mb-4">
            {dict.productDetail.specs}
          </h3>
          <SpecTable entries={specEntries} specLabels={specLabels} />
        </div>

        <div className="bg-card border border-line rounded-2xl p-6 shadow-lift">
          <h3 className="font-display font-semibold text-ink text-lg mb-4">
            {dict.productDetail.compatibility}
          </h3>
          <CompatibilityBadges badges={product.compatibility} />
          <p className="text-xs font-sans text-muted mt-4 leading-relaxed">
            {dict.productDetail.compatNote}
          </p>
        </div>
      </div>
    </>
  );
}
