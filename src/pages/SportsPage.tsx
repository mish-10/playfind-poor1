import { SPORT_CATEGORIES } from '../data/sports';
import { SportName } from '../types';

interface SportsPageProps {
  onViewAthletes: (sport: SportName) => void;
  onViewOpportunities: (sport: SportName) => void;
}

export function SportsPage({
  onViewAthletes,
  onViewOpportunities,
}: SportsPageProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 rounded p-6">
        <h1 className="text-2xl font-bold text-[#0f2b4c] mb-1">
          Sports Directory
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Basic information about the six sports currently supported in the
          PLAYFIND directory.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SPORT_CATEGORIES.map((sport) => (
            <div
              key={sport.name}
              className="border border-slate-300 rounded bg-slate-50 p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-lg font-bold text-[#0f2b4c] mb-2 pb-2 border-b border-slate-200">
                  {sport.name}
                </h2>
                <p className="text-sm text-slate-700 mb-2">
                  {sport.shortDescription}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {sport.details}
                </p>
                <div className="text-xs text-slate-700 space-y-1 bg-white border border-slate-200 rounded p-3">
                  <p>
                    <strong>Typical Age Group:</strong> {sport.typicalAgeGroup}
                  </p>
                  <p>
                    <strong>Basic Equipment:</strong> {sport.equipmentNote}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => onViewAthletes(sport.name)}
                  className="px-3 py-1.5 bg-sky-600 text-white text-xs font-semibold rounded hover:bg-sky-700 cursor-pointer"
                >
                  Browse {sport.name} Athletes
                </button>
                <button
                  type="button"
                  onClick={() => onViewOpportunities(sport.name)}
                  className="px-3 py-1.5 bg-white text-[#0f2b4c] border border-slate-300 text-xs font-semibold rounded hover:bg-slate-100 cursor-pointer"
                >
                  View Sample Academies
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
