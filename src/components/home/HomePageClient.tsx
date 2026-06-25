"use client";

import HomeHeroCarousel from "@/components/home/HomeHeroCarousel";
import HomeCategoriesSection from "@/components/home/HomeCategoriesSection";
import HomeKitsSection from "@/components/home/HomeKitsSection";
import HomePopularSection from "@/components/home/HomePopularSection";
import WhyUsParallaxSection from "@/components/home/WhyUsParallaxSection";

export default function HomePageClient() {
  return (
    <div>
      <HomeHeroCarousel />
      <HomeCategoriesSection />
      <HomeKitsSection />
      <HomePopularSection />
      <WhyUsParallaxSection />
    </div>
  );
}
