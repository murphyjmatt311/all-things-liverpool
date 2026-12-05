import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export const Header = () => {
  const todayLabel = format(new Date(), 'EEEE, MMM d');

  return (
    <header className="bg-white border-b border-gray-200/80 py-5 md:py-6">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 relative">
        {/* Left: Title & Subtitle */}
        <Link
          to="/"
          className="group flex flex-col z-10 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
        >
          <span className="text-xl md:text-2xl font-bold text-gray-900 font-serif tracking-tight group-hover:text-lfc-red transition-colors">
            All Things Liverpool
          </span>
          <span className="text-xs text-gray-500 font-serif italic mt-0.5">
            You&apos;ll Never Walk Alone
          </span>
        </Link>

        {/* Center: Logo (Absolute on Desktop, Inline Right on Mobile) */}
        <Link
          to="/"
          aria-label="All Things Liverpool home"
          className="shrink-0 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lfc-red"
        >
          <img
            src="/lfc-fan-logo.png"
            alt="LFC Logo"
            className="h-11 md:h-14 w-auto object-contain transition-transform duration-300 hover:scale-105"
          />
        </Link>

        {/* Right: Editorial Date */}
        <div className="hidden md:flex flex-col items-end z-10 text-right">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-600">
            {todayLabel}
          </span>
          <span className="text-[11px] text-gray-500 mt-0.5">
            LFC News &amp; Podcasts
          </span>
        </div>
      </div>
    </header>
  );
};
