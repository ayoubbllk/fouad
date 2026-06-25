import { blogArticles } from "@/data/blog";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

interface BlogPageProps {
  params: { locale: string };
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "blog");
  return buildPageMetadata({
    locale,
    path: "/blog",
    title: seo.title,
    description: seo.description,
  });
}

export default function BlogPage({ params }: BlogPageProps) {
  const locale = params.locale as Locale;

  return (
    <div className="max-w-6xl mx-auto">
      <section className="px-4 md:px-8 py-12 md:py-16 border-b border-line">
        <p className="tech-label text-accent mb-3">
          {locale === "ar" ? "موارد تقنية" : "Ressources techniques"}
        </p>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-ink">
          {locale === "ar" ? "المدونة والأدلة" : "Blog & Guides"}
        </h1>
        <p className="font-sans text-muted text-base mt-4 max-w-2xl">
          {locale === "ar"
            ? "مقالات من خبرائنا لمساعدتك في اختيار وتركيب أنظمة التحكم بالدخول."
            : "Articles rédigés par nos experts pour vous aider à choisir, dimensionner et installer vos systèmes de contrôle d'accès."}
        </p>
      </section>

      <section className="px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/${locale}/blog/${article.slug}`}
              className="group bg-card border border-line rounded-xl overflow-hidden hover:border-accent hover:shadow-lift transition-all duration-300 btn-press"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width:768px) 100vw, 50vw"
                />
                <span className="absolute top-3 left-3 text-[10px] font-sans font-medium px-2 py-0.5 rounded-full bg-accent text-white">
                  {article.category}
                </span>
              </div>
              <div className="p-5">
                <h2 className="font-display font-bold text-ink text-lg leading-snug group-hover:text-accent transition-colors duration-300">
                  {article.title}
                </h2>
                <p className="text-sm font-sans text-muted mt-2 line-clamp-2">
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-3 mt-4 text-xs font-sans text-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {article.readTime}
                  </span>
                  <span>
                    {new Date(article.date).toLocaleDateString(
                      locale === "ar" ? "ar-DZ" : "fr-FR",
                      { day: "numeric", month: "long", year: "numeric" }
                    )}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
