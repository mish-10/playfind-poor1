import { Info, MapPin, Phone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DEMO_OPPORTUNITIES } from '../data/opportunities';
import { SPORTS, SportName } from '../types';

interface OpportunitiesPageProps {
  initialSportFilter: SportName | '';
}

export function OpportunitiesPage({
  initialSportFilter,
}: OpportunitiesPageProps) {
  const [selectedSport, setSelectedSport] = useState<string>(initialSportFilter);

  useEffect(() => {
    setSelectedSport(initialSportFilter);
  }, [initialSportFilter]);

  const filteredListings = useMemo(() => {
    if (!selectedSport) return DEMO_OPPORTUNITIES;
    return DEMO_OPPORTUNITIES.filter((item) => item.sport === selectedSport);
  }, [selectedSport]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 rounded p-6">
        <h1 className="text-2xl font-bold text-[#0f2b4c] mb-1">
          Local Academies &amp; Coaching Opportunities
        </h1>
        <p className="text-sm text-slate-600 mb-4">
          A basic list of sample sports academies and practice grounds across
          smaller Indian towns.
        </p>

        {/* Clear Demonstration Data Label */}
        <div
          role="note"
          className="bg-amber-50 border border-amber-300 rounded p-3.5 mb-5 flex items-start gap-2.5"
        >
          <Info size={18} className="text-amber-800 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-amber-900">
            <strong>Demonstration Data Notice:</strong> All academy names,
            timings, and contact details shown on this page are fictional sample
            listings created for demonstration purposes only.
          </p>
        </div>

        {/* Simple Sport Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded p-4 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="oppSportFilter"
              className="text-xs font-semibold text-[#0f2b4c]"
            >
              Show Sport:
            </label>
            <select
              id="oppSportFilter"
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded text-sm bg-white focus:outline-none focus:border-sky-600"
            >
              <option value="">All Sports</option>
              {SPORTS.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
            {selectedSport && (
              <button
                type="button"
                onClick={() => setSelectedSport('')}
                className="text-xs text-sky-700 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <span className="text-xs text-slate-600">
            {filteredListings.length} sample listing
            {filteredListings.length === 1 ? '' : 's'}
          </span>
        </div>

        {filteredListings.length === 0 ? (
          <div className="py-10 text-center bg-slate-50 border border-slate-200 rounded text-sm text-slate-600">
            No sample academy listings found for {selectedSport}.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((item) => (
              <div
                key={item.id}
                className="border border-slate-300 rounded bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0f2b4c]">
                      {item.academyName}
                    </h2>
                    <p className="text-xs text-slate-600 flex items-center gap-1 mt-1">
                      <MapPin size={13} className="text-sky-700" />
                      {item.city}, {item.state}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                      {item.sport}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300">
                      Demo Data
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-700 mb-3">{item.description}</p>

                <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    <strong>Typical Timings:</strong> {item.timings}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone size={12} className="text-sky-700 shrink-0" />
                    <span>{item.contactInfo}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
