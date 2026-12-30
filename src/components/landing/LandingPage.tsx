import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { HeroSection } from './HeroSection';
import { FeaturesSection } from './FeaturesSection';
import { HowItWorksSection } from './HowItWorksSection';
import { CategoriesSection } from './CategoriesSection';
import { SupportedAISection } from './SupportedAISection';
import { FAQSection } from './FAQSection';

interface LandingPageProps {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col selection:bg-blue-600 selection:text-white transition-colors">
      <Navbar onEnterApp={onEnterApp} />

      <main className="flex-1">
        <HeroSection onStartCreating={() => onEnterApp()} onExploreTemplates={() => onEnterApp()} />
        <FeaturesSection />
        <HowItWorksSection />
        <CategoriesSection onSelectCategory={() => onEnterApp()} />
        <SupportedAISection />
        <FAQSection />
      </main>

      <Footer />
    </div>
  );
};
