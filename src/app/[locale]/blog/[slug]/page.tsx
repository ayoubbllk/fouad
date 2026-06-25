import Button from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import YoutubeEmbed from "@/components/ui/YoutubeEmbed";
import { blogArticles, getArticleBySlug as getStaticArticle } from "@/data/blog";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { articleJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { parseYoutubeId } from "@/lib/youtube";
import { getArticleBySlug } from "@/server/services/blog.service";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, ArrowLeft } from "lucide-react";

interface BlogArticlePageProps {
  params: { locale: string; slug: string };
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    blogArticles.map((a) => ({ locale, slug: a.slug }))
  );
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};

  const article =
    (await getArticleBySlug(params.slug, locale)) ??
    getStaticArticle(params.slug);
  if (!article) return { title: "Article introuvable" };

  const title =
    locale === "ar"
      ? `${article.title} — هاي تك`
      : `${article.title} — Hi Tech & Accessories`;

  return buildPageMetadata({
    locale,
    path: `/blog/${article.slug}`,
    title,
    description: article.excerpt,
    image: article.image,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) notFound();

  const article =
    (await getArticleBySlug(params.slug, locale)) ??
    getStaticArticle(params.slug);

  if (!article) notFound();

  const hasYoutube = article.youtubeUrl && parseYoutubeId(article.youtubeUrl);
  const gallery = article.galleryImages ?? [];
  const videos = article.videos ?? [];

  return (
    <>
      <JsonLd data={articleJsonLd(article, locale)} />
      <article className="max-w-3xl mx-auto">
      <div className="px-4 md:px-8 pt-6">
        <Link
          href={`/${locale}/blog`}
          className="inline-flex items-center gap-2 text-sm font-sans text-accent hover:underline transition-all duration-300 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au blog
        </Link>
      </div>

      <div className="relative h-56 md:h-72 mx-4 md:mx-8 mt-4 rounded-xl overflow-hidden">
        <Image
          src={article.image}
          alt={article.title}
          fill
          className="object-cover"
          priority
          sizes="(max-width:768px) 100vw, 768px"
          unoptimized={article.image.startsWith("/uploads/")}
        />
      </div>

      <div className="px-4 md:px-8 py-8">
        <span className="text-xs font-sans font-medium px-2 py-0.5 rounded-full bg-accent/20 text-accent">
          {article.category}
        </span>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-ink mt-4 leading-tight">
          {article.title}
        </h1>
        <div className="flex items-center gap-3 mt-4 text-sm font-sans text-muted">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {article.readTime} de lecture
          </span>
          <span>
            {new Date(article.date).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        {hasYoutube && (
          <div className="mt-8">
            <YoutubeEmbed url={article.youtubeUrl!} title={article.title} />
          </div>
        )}

        <div className="mt-8 space-y-5">
          {article.content.map((paragraph, i) => (
            <p
              key={i}
              className="font-sans text-ink/90 text-base leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>

        {gallery.length > 0 && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {gallery.map((img, i) => (
              <div
                key={i}
                className="relative aspect-video rounded-xl overflow-hidden border border-line"
              >
                <Image
                  src={img}
                  alt={`${article.title} - photo ${i + 1}`}
                  fill
                  className="object-cover"
                  unoptimized={img.startsWith("/uploads/")}
                />
              </div>
            ))}
          </div>
        )}

        {videos.length > 0 && (
          <div className="mt-10 space-y-6">
            {videos.map((url, i) => (
              <div
                key={i}
                className="relative w-full rounded-xl overflow-hidden border border-line bg-black aspect-video"
              >
                <video
                  src={url}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                  preload="metadata"
                />
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 p-6 bg-card border border-line rounded-xl">
          <p className="font-display font-semibold text-ink mb-3">
            Besoin de conseils pour votre projet ?
          </p>
          <Link href={`/${locale}/contact`}>
            <Button variant="primary">Contactez un expert</Button>
          </Link>
        </div>
      </div>
      </article>    </>
  );
}