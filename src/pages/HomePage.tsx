import { ArrowRight, MapPin, Trophy, UserPlus, Users } from 'lucide-react';
import { SPORT_CATEGORIES } from '../data/sports';
import { PageRoute, SportName } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onBrowseSport: (sport: SportName) => void;
}

export function HomePage({ onNavigate, onBrowseSport }: HomePageProps) {
  const featuredSports = SPORT_CATEGORIES.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Main Introduction Banner */}
      <section className="bg-white border border-slate-300 rounded p-6 sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 mb-2">
            Local Sports Talent Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0f2b4c] mb-4">
            Find Your Place in Sports.
          </h1>
          <p className="text-base text-slate-700 leading-relaxed mb-6">
            PLAYFIND is a simple online directory designed for young athletes in
            smaller Indian towns. Register your basic sports profile, browse
            other local athletes by sport, and explore sports categories and
            sample coaching opportunities.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('sports')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0f2b4c] border border-sky-600 text-sm font-semibold rounded hover:bg-sky-50 cursor-pointer"
            >
              Browse Sports
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 text-white text-sm font-semibold rounded hover:bg-sky-700 cursor-pointer"
            >
              <UserPlus size={16} />
              Register as an Athlete
            </button>
          </div>
        </div>
      </section>

      {/* Simple Overview Steps */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-300 rounded p-5">
          <div className="inline-flex items-center justify-center w-9 h-9 bg-sky-100 text-sky-700 rounded mb-3">
            <UserPlus size={18} />
          </div>
          <h2 className="text-base font-bold text-[#0f2b4c] mb-1">
            1. Register Details
          </h2>
          <p className="text-sm text-slate-600">
            Submit your name, age, town, state, preferred sport, and experience
            level using a short registration form.
          </p>
        </div>

        <div className="bg-white border border-slate-300 rounded p-5">
          <div className="inline-flex items-center justify-center w-9 h-9 bg-sky-100 text-sky-700 rounded mb-3">
            <Users size={18} />
          </div>
          <h2 className="text-base font-bold text-[#0f2b4c] mb-1">
            2. Browse Athletes
          </h2>
          <p className="text-sm text-slate-600">
            View registered athletes in the directory and search by preferred
            sport to discover players from different towns.
          </p>
        </div>

        <div className="bg-white border border-slate-300 rounded p-5">
          <div className="inline-flex items-center justify-center w-9 h-9 bg-sky-100 text-sky-700 rounded mb-3">
            <MapPin size={18} />
          </div>
          <h2 className="text-base font-bold text-[#0f2b4c] mb-1">
            3. Check Opportunities
          </h2>
          <p className="text-sm text-slate-600">
            Explore sample local academies and coaching centers listed for
            demonstration purposes across six sports.
          </p>
        </div>
      </section>

      {/* Featured Sports Categories */}
      <section className="bg-white border border-slate-300 rounded p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 mb-4">
          <div className="flex items-center gap-2">
            <Trophy size={18} className="text-sky-700" />
            <h2 className="text-xl font-bold text-[#0f2b4c]">
              Featured Sports Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sports')}
            className="text-sm font-medium text-sky-700 hover:underline cursor-pointer"
          >
            View all sports
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredSports.map((sport) => (
            <div
              key={sport.name}
              className="bg-slate-50 border border-slate-300 rounded p-4 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-bold text-[#0f2b4c] mb-1">
                  {sport.name}
                </h3>
                <p className="text-sm text-slate-600 mb-4">
                  {sport.shortDescription}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBrowseSport(sport.name)}
                className="text-left text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                View {sport.name} athletes &rarr;
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Directory Callout */}
      <section className="bg-sky-50 border border-sky-200 rounded p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0f2b4c]">
            Looking for sample coaching listings?
          </h2>
          <p className="text-sm text-slate-700 mt-1">
            View demonstration sports academies and coaching timings across
            different Indian towns.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('opportunities')}
          className="px-4 py-2 bg-[#0f2b4c] text-white text-sm font-semibold rounded hover:bg-[#1e3a5f] shrink-0 cursor-pointer"
        >
          View Opportunities
        </button>
      </section>
    </div>
  );
}
