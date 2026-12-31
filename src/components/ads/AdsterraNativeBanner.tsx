import React, { useEffect, useRef } from 'react';
import { ADSTERRA_SCRIPTS } from './adsterraConfig';

interface AdsterraNativeBannerProps {
  className?: string;
}

/**
 * Renders the Adsterra Native Banner (4:1 widget layout).
 * Only one instance should be mounted on screen at a time because Adsterra
 * targets the fixed container ID.
 */
export const AdsterraNativeBanner: React.FC<AdsterraNativeBannerProps> = ({
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const { id, src, containerId } = ADSTERRA_SCRIPTS.nativeBanner;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = src;

    host.prepend(script);

    return () => {
      if (script.parentNode === host) {
        host.removeChild(script);
      }
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [src, containerId]);

  return (
    <section
      aria-label="Sponsored content"
      data-adsterra-zone={id}
      className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/70 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 select-none">
            Sponsored
          </span>
        </div>
        <div ref={hostRef} className="w-full min-h-[120px] overflow-hidden">
          <div id={containerId} className="w-full" />
        </div>
      </div>
    </section>
  );
};
