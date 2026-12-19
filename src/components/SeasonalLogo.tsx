export function SeasonalLogo({ className }: { className: string }) {
  return (
    <>
      <img src="https://iburuj1yfvzpdtt7.public.blob.vercel-storage.com/logo.png" alt="CMCM Canada Logo" className={`${className} brand-standard`} />
      <img src="/cmcm-christmas.png" alt="CMCM Canada Logo" className={`${className} brand-christmas`} />
    </>
  );
}
