import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { HeroSection } from './HeroSection';
import { FeaturesSection } from './FeaturesSection';
import { HowItWorksSection } from './HowItWorksSection';
import { CategoriesSection } from './CategoriesSection';
import { SupportedAISection } from './SupportedAISection';
import { FAQSection } from './FAQSection';
import { AdsterraBanner, AdsterraResponsiveLeaderboard } from '../ads/AdsterraBanner';
import { AdsterraNativeBanner } from '../ads/AdsterraNativeBanner';
import { AdsterraSmartlink } from '../ads/AdsterraSmartlink';

interface LandingPageProps {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col selection:bg-blue-600 selection:text-white transition-colors">
      <Navbar onEnterApp={onEnterApp} />

      <div className="flex-1 flex justify-center w-full">
        <main className="flex-1 min-w-0">
          <HeroSection onStartCreating={() => onEnterApp()} onExploreTemplates={() => onEnterApp()} />
          <FeaturesSection />

          {/* Leaderboard: 728x90 on desktop, 320x50 on mobile */}
          <div className="py-6 px-4 bg-neutral-50 dark:bg-neutral-950">
            <AdsterraResponsiveLeaderboard />
          </div>

          <HowItWorksSection />
          <CategoriesSection onSelectCategory={() => onEnterApp()} />

          {/* Native Banner (4:1 widget layout) */}
          <div className="py-8 bg-neutral-50 dark:bg-neutral-950">
            <AdsterraNativeBanner />
          </div>

          <SupportedAISection />

          {/* 468x60 Banner */}
          <div className="py-6 px-4 hidden sm:flex justify-center bg-neutral-50 dark:bg-neutral-950">
            <AdsterraBanner size="468x60" />
          </div>

          <FAQSection />

          {/* Sponsored Partners Strip: 300x250 + Smartlink + 160x300 */}
          <section
            aria-label="Sponsored partners"
            className="py-10 px-4 sm:px-6 lg:px-8 border-t border-neutral-200/70 dark:border-neutral-800/80 bg-neutral-100/50 dark:bg-neutral-900/30"
          >
            <div className="max-w-5xl mx-auto">
              <p className="text-center text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-6 select-none">
                Sponsored Partners — Keeping Promptiva Free
              </p>
              <div className="flex flex-wrap items-end justify-center gap-6 lg:gap-8">
                <AdsterraBanner size="300x250" />
                <AdsterraSmartlink variant="card" />
                <div className="hidden sm:flex">
                  <AdsterraBanner size="160x300" />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Right Skyscraper Rail (160x600) on wide desktop screens */}
        <aside
          aria-label="Advertisement rail"
          className="hidden 2xl:flex flex-col items-center w-[192px] shrink-0 px-3 py-8 border-l border-neutral-200/60 dark:border-neutral-800/60"
        >
          <div className="sticky top-24">
            <AdsterraBanner size="160x600" />
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
};
