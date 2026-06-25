"use client";

import ProductOrderForm from "@/components/forms/ProductOrderForm";
import ChainReactionKit from "@/components/product/ChainReactionKit";
import ProductAccordion from "@/components/product/ProductAccordion";
import ProductGallery from "@/components/product/ProductGallery";
import ProductPriceCTA from "@/components/product/ProductPriceCTA";
import ProductRatingSummary from "@/components/product/ProductRatingSummary";
import ProductReviews from "@/components/product/ProductReviews";
import ProductTrustBar from "@/components/product/ProductTrustBar";
import ProductTutorialSection from "@/components/product/ProductTutorialSection";
import ProductVideosSection from "@/components/product/ProductVideosSection";
import RfidFrequencySelector from "@/components/product/RfidFrequencySelector";
import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { useCategoryLabel } from "@/context/ProductCategoriesContext";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types/product";
import type { ProductReviewSummary } from "@/types/review";
import { ChevronRight, Shield } from "lucide-react";

interface ProductPageContentProps {
  product: Product;
  reviewSummary: ProductReviewSummary;
}

export default function ProductPageContent({
  product,
  reviewSummary,
}: ProductPageContentProps) {
  const dict = useT();
  const { locale } = useLocale();
  const categoryLabel = useCategoryLabel(product.category, dict);

  const quickSpecs = Object.entries(product.specs)
    .filter(([, v]) => v)
    .slice(0, 4);

  const specLabels = dict.productDetail.specLabels;

  const scrollToReviews = () => {
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="pb-44 md:pb-16">
      <nav
        className="hidden md:block max-w-7xl mx-auto px-6 lg:px-8 pt-6"
        aria-label="breadcrumb"
      >
        <ol className="flex items-center gap-1.5 text-sm font-sans text-muted flex-wrap">
          <li>
            <LocalizedLink href="/" className="hover:text-ink transition-colors">
              {dict.productDetail.breadcrumbHome}
            </LocalizedLink>
          </li>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
          <li>
            <LocalizedLink href="/products" className="hover:text-ink transition-colors">
              {dict.productDetail.breadcrumbCatalog}
            </LocalizedLink>
          </li>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
          <li>
            <LocalizedLink
              href={`/products?category=${product.category}`}
              className="hover:text-ink transition-colors"
            >
              {categoryLabel}
            </LocalizedLink>
          </li>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
          <li className="text-ink font-medium truncate max-w-md">{product.name}</li>
        </ol>
      </nav>

      <article
        className="max-w-7xl mx-auto md:px-6 lg:px-8 md:py-8"
        itemScope
        itemType="https://schema.org/Product"
      >
        <meta itemProp="sku" content={product.id} />
        <meta itemProp="name" content={product.name} />
        <meta itemProp="description" content={product.description} />

        <div className="md:grid md:grid-cols-2 md:gap-10 lg:gap-16 md:items-start">
          <ProductGallery images={product.images} productName={product.name} />

          <aside className="hidden md:block md:sticky md:top-24 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-3">
                {product.isNew && (
                  <span className="tech-label px-2.5 py-1 rounded-full bg-accent/20 text-accent border border-accent/30">
                    {dict.common.new}
                  </span>
                )}
                <span className="tech-label text-accent">{categoryLabel}</span>
                {product.frequency && (
                  <>
                    <span className="text-muted">·</span>
                    <span className="tech-label text-muted">{product.frequency}</span>
                  </>
                )}
              </div>

              <h1 className="font-display font-bold text-3xl lg:text-4xl text-ink leading-tight text-balance">
                {product.name}
              </h1>

              <div className="mt-3">
                <ProductRatingSummary
                  summary={reviewSummary}
                  onClick={scrollToReviews}
                />
              </div>

              <p className="font-sans text-muted text-base mt-4 leading-relaxed">
                {product.description}
              </p>
            </div>

            <ProductTrustBar />

            {quickSpecs.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {quickSpecs.map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-paper border border-line rounded-xl px-3 py-2.5"
                  >
                    <p className="tech-label text-muted">
                      {specLabels[key as keyof typeof specLabels] ?? key}
                    </p>
                    <p className="font-display font-semibold text-ink text-sm mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {product.hasRfidSelector && (
              <RfidFrequencySelector
                defaultFrequency={product.frequency}
                variant="compact"
              />
            )}

            <div itemProp="offers" itemScope itemType="https://schema.org/Offer">
              <meta
                itemProp="availability"
                content={
                  product.stock
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock"
                }
              />
              <meta itemProp="priceCurrency" content="DZD" />
              <meta itemProp="price" content={String(product.price)} />
              <ProductPriceCTA product={product} variant="inline" />
            </div>

            <div className="flex items-start gap-3 bg-paper border border-line rounded-xl p-4">
              <Shield className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-semibold text-ink text-sm">
                  {dict.productDetail.warrantyTitle}
                </p>
                <p className="text-xs font-sans text-muted mt-1 leading-relaxed">
                  {dict.productDetail.warrantyDesc}
                </p>
              </div>
            </div>
          </aside>
        </div>

        <div className="md:hidden px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2 mb-2">
            {product.isNew && (
              <span className="tech-label px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30">
                {dict.common.new}
              </span>
            )}
            <span className="tech-label text-accent">{categoryLabel}</span>
          </div>
          <h1 className="font-display font-bold text-xl text-ink">{product.name}</h1>
          <div className="mt-2">
            <ProductRatingSummary
              summary={reviewSummary}
              onClick={scrollToReviews}
            />
          </div>
          <p className="font-display font-bold text-2xl text-ink mt-2">
            {formatPrice(product.price, locale)}
          </p>
          <div className="mt-3">
            <ProductTrustBar />
          </div>
        </div>

        {product.hasRfidSelector && (
          <div className="md:hidden">
            <RfidFrequencySelector defaultFrequency={product.frequency} />
          </div>
        )}

        <div className="md:hidden px-4 py-6 border-b border-line">
          <div className="bg-card border border-line rounded-2xl p-5">
            <ProductOrderForm product={product} />
          </div>
        </div>

        <div className="md:mt-16 space-y-12 md:space-y-16">
          <ProductTutorialSection tutorialYoutubeUrl={product.tutorialYoutubeUrl} />
          <ProductVideosSection videos={product.videos} />

          <ProductReviews
            productId={product.id}
            initialSummary={reviewSummary}
          />

          <section>
            <div className="px-4 md:px-0 mb-6">
              <p className="tech-label text-accent mb-2">{dict.productDetail.configLabel}</p>
              <h2 className="font-display font-bold text-xl md:text-2xl text-ink">
                {dict.productDetail.configTitle}
              </h2>
            </div>
            <ChainReactionKit product={product} />
          </section>

          <section>
            <div className="px-4 md:px-0 mb-6">
              <p className="tech-label text-accent mb-2">{dict.productDetail.detailsLabel}</p>
              <h2 className="font-display font-bold text-xl md:text-2xl text-ink">
                {dict.productDetail.detailsTitle}
              </h2>
            </div>
            <ProductAccordion product={product} />
          </section>
        </div>
      </article>

      <ProductPriceCTA product={product} variant="sticky" />
    </div>
  );
}
