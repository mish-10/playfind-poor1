import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-white border-t border-slate-300 mt-10">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-sm font-bold text-[#0f2b4c]">
              PLAYFIND – Local Sports Talent Directory
            </p>
            <p className="text-xs text-slate-600 mt-1">
              A basic directory prototype for athletes in smaller Indian towns.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-sky-700">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:underline cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="hover:underline cursor-pointer"
            >
              Register Athlete
            </button>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="hover:underline cursor-pointer"
            >
              Athlete Directory
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sports')}
              className="hover:underline cursor-pointer"
            >
              Sports
            </button>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="hover:underline cursor-pointer"
            >
              Opportunities
            </button>
          </div>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>
            Note: Sample academy listings and profiles labeled &ldquo;Sample&rdquo;
            are demonstration data only.
          </p>
          <p>&copy; {new Date().getFullYear()} PLAYFIND</p>
        </div>
      </div>
    </footer>
  );
}
