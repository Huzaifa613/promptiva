import React, { useMemo } from 'react';
import { ADSTERRA_BANNERS, AdsterraBannerSize } from './adsterraConfig';

interface AdsterraBannerProps {
  size: AdsterraBannerSize;
  className?: string;
  showLabel?: boolean;
}

/**
 * Renders an Adsterra iframe banner inside an isolated srcDoc iframe so multiple
 * banners with different `atOptions` configs never overwrite each other globally.
 */
export const AdsterraBanner: React.FC<AdsterraBannerProps> = ({
  size,
  className = '',
  showLabel = true,
}) => {
  const config = ADSTERRA_BANNERS[size];

  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${config.key}',
        'format' : 'iframe',
        'height' : ${config.height},
        'width' : ${config.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${config.src}"></script>
  </body>
</html>`;
  }, [config]);

  return (
    <div
      className={`flex flex-col items-center justify-center max-w-full overflow-hidden ${className}`}
      data-adsterra-zone={config.id}
    >
      {showLabel && (
        <span className="text-[10px] font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5 select-none">
          Advertisement
        </span>
      )}
      <div className="rounded-xl overflow-hidden bg-neutral-100/70 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800/80 flex items-center justify-center max-w-full">
        <iframe
          title={`Advertisement ${config.name}`}
          srcDoc={srcDoc}
          width={config.width}
          height={config.height}
          loading="lazy"
          scrolling="no"
          frameBorder={0}
          className={`border-0 block overflow-hidden bg-transparent ${config.sizeClass}`}
        />
      </div>
    </div>
  );
};

/**
 * Responsive horizontal leaderboard: shows 728x90 on tablet/desktop and 320x50 on mobile.
 */
export const AdsterraResponsiveLeaderboard: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div className={`w-full flex flex-col items-center justify-center ${className}`}>
      <div className="hidden md:flex justify-center w-full">
        <AdsterraBanner size="728x90" />
      </div>
      <div className="flex md:hidden justify-center w-full">
        <AdsterraBanner size="320x50" />
      </div>
    </div>
  );
};
