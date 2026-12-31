import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { ADSTERRA_SCRIPTS } from './adsterraConfig';

interface AdsterraSmartlinkProps {
  variant?: 'card' | 'compact' | 'link';
  className?: string;
}

/**
 * Renders the Adsterra Smartlink as a clearly labeled Sponsored partner link/card.
 */
export const AdsterraSmartlink: React.FC<AdsterraSmartlinkProps> = ({
  variant = 'card',
  className = '',
}) => {
  const { id, url } = ADSTERRA_SCRIPTS.smartlink;

  if (variant === 'link') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-adsterra-zone={id}
        className={`inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors ${className}`}
      >
        <span>Featured Partner Offer</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
    );
  }

  if (variant === 'compact') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-adsterra-zone={id}
        className={`block p-3 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200/70 dark:border-blue-800/60 hover:border-blue-400 dark:hover:border-blue-600 transition-all group ${className}`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Sponsored
          </span>
          <ExternalLink className="w-3 h-3 text-blue-500 group-hover:translate-x-0.5 transition-transform" />
        </div>
        <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 leading-snug">
          Discover Partner Tools
        </p>
        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
          Supports free Promptiva access
        </p>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      data-adsterra-zone={id}
      className={`flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 text-white shadow-md shadow-blue-500/15 hover:shadow-lg hover:scale-[1.01] transition-all w-full max-w-[300px] min-h-[250px] group ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold uppercase tracking-wider">
          Sponsored
        </span>
        <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-2 my-4">
        <h3 className="text-lg font-extrabold font-display leading-tight">
          Explore Our Featured Partner
        </h3>
        <p className="text-xs text-blue-100 leading-relaxed">
          Check out curated partner offers &amp; deals. Visiting helps keep Promptiva 100% free with no account required.
        </p>
      </div>

      <div className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white text-neutral-900 font-bold text-xs group-hover:bg-blue-50 transition-colors">
        <span>Visit Partner Offer</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </div>
    </a>
  );
};
