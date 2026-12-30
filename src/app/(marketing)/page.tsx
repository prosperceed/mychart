import { ClosingCtaSection } from "@/features/marketing/components/closing-cta-section";
import { FaqSection } from "@/features/marketing/components/faq-section";
import { FeaturesOverviewSection } from "@/features/marketing/components/features-overview-section";
import { LandingJsonLd } from "@/features/marketing/components/json-ld";
import { LandingFooter } from "@/features/marketing/components/landing-footer";
import { LandingHeader } from "@/features/marketing/components/landing-header";
import { LandingHero } from "@/features/marketing/components/landing-hero";
import { LeftOutSection } from "@/features/marketing/components/left-out-section";
import { MarketsStrip } from "@/features/marketing/components/markets-strip";
import { MotionProvider } from "@/features/marketing/components/motion/motion-provider";
import { ScrollProgressBar } from "@/features/marketing/components/motion/scroll-progress-bar";
import { PillarsSection } from "@/features/marketing/components/pillars-section";
import { ReviewSection } from "@/features/marketing/components/review-section";
import { WorkspaceSection } from "@/features/marketing/components/workspace-section";

export default function HomePage() {
  return (
    <MotionProvider>
      <LandingJsonLd />
      <div id="top" className="relative flex min-h-screen flex-col overflow-x-clip bg-bg text-fg">
        <ScrollProgressBar />
        <LandingHeader />
        <main className="flex-1">
          <LandingHero />
          <MarketsStrip />
          <FeaturesOverviewSection />
          <WorkspaceSection />
          <ReviewSection />
          <PillarsSection />
          <LeftOutSection />
          <FaqSection />
          <ClosingCtaSection />
        </main>
        <LandingFooter />
      </div>
    </MotionProvider>
  );
}
