import { RefreshCw, Search, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AthleteProfile, PageRoute, SPORTS, SportName } from '../types';

interface DirectoryPageProps {
  athletes: AthleteProfile[];
  loading: boolean;
  loadError: string | null;
  initialSportFilter: SportName | '';
  onRefresh: () => void;
  onSelectAthlete: (athlete: AthleteProfile) => void;
  onNavigate: (page: PageRoute) => void;
}

export function DirectoryPage({
  athletes,
  loading,
  loadError,
  initialSportFilter,
  onRefresh,
  onSelectAthlete,
  onNavigate,
}: DirectoryPageProps) {
  const [sportSearchText, setSportSearchText] = useState<string>(initialSportFilter);
  const [selectedSport, setSelectedSport] = useState<string>(initialSportFilter);

  useEffect(() => {
    setSelectedSport(initialSportFilter);
    setSportSearchText(initialSportFilter);
  }, [initialSportFilter]);

  const filteredAthletes = useMemo(() => {
    const queryText = sportSearchText.trim().toLowerCase();
    return athletes.filter((athlete) => {
      const matchesDropdown =
        selectedSport === '' || athlete.preferredSport === selectedSport;
      const matchesText =
        queryText === '' ||
        athlete.preferredSport.toLowerCase().includes(queryText);
      return matchesDropdown && matchesText;
    });
  }, [athletes, sportSearchText, selectedSport]);

  const handleClear = () => {
    setSportSearchText('');
    setSelectedSport('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 rounded p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 mb-5">
          <div>
            <h1 className="text-2xl font-bold text-[#0f2b4c]">
              Athlete Directory
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Browse registered athletes and sample demonstration profiles. Click
              any card to view profile details.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-[#0f2b4c] border border-slate-300 text-xs font-semibold rounded hover:bg-slate-200 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-sky-600 text-white text-xs font-semibold rounded hover:bg-sky-700 cursor-pointer"
            >
              <UserPlus size={14} />
              Add Athlete
            </button>
          </div>
        </div>

        {/* Basic Search by Preferred Sport */}
        <div className="bg-slate-50 border border-slate-200 rounded p-4 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <label
                htmlFor="sportSearch"
                className="block text-xs font-semibold text-[#0f2b4c] mb-1"
              >
                Search by Preferred Sport
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                />
                <input
                  id="sportSearch"
                  type="text"
                  value={sportSearchText}
                  onChange={(e) => setSportSearchText(e.target.value)}
                  placeholder="Type a sport (e.g. Cricket, Football)"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-sm bg-white focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="sportSelect"
                className="block text-xs font-semibold text-[#0f2b4c] mb-1"
              >
                Select Sport
              </label>
              <select
                id="sportSelect"
                value={selectedSport}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedSport(val);
                  setSportSearchText(val);
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white focus:outline-none focus:border-sky-600"
              >
                <option value="">All Sports</option>
                {SPORTS.map((sport) => (
                  <option key={sport} value={sport}>
                    {sport}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleClear}
                className="w-full px-3 py-2 bg-white border border-slate-300 text-sm text-slate-700 font-medium rounded hover:bg-slate-100 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {loadError && (
          <div
            role="alert"
            className="bg-amber-50 border border-amber-300 text-amber-900 rounded p-3 text-sm mb-4"
          >
            {loadError} Showing sample demonstration profiles below.
          </div>
        )}

        <p className="text-xs text-slate-600 mb-3">
          {loading
            ? 'Loading athlete directory...'
            : `Showing ${filteredAthletes.length} athlete${
                filteredAthletes.length === 1 ? '' : 's'
              }.`}
        </p>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-600 border border-slate-200 rounded bg-slate-50">
            Loading registered athletes...
          </div>
        ) : filteredAthletes.length === 0 ? (
          <div className="py-10 text-center border border-slate-200 rounded bg-slate-50 px-4">
            <p className="text-sm font-semibold text-[#0f2b4c] mb-1">
              No athletes found for that sport.
            </p>
            <p className="text-xs text-slate-600 mb-3">
              Try clearing your search or registering a new athlete.
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 bg-white border border-slate-300 text-xs font-semibold text-[#0f2b4c] rounded hover:bg-slate-100 cursor-pointer"
            >
              Show All Athletes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAthletes.map((athlete) => (
              <div
                key={athlete.id}
                className="border border-slate-300 rounded bg-white p-4 flex flex-col justify-between hover:border-sky-500"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="text-base font-bold text-[#0f2b4c]">
                      {athlete.fullName}
                    </h2>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border shrink-0 ${
                        athlete.isDemo
                          ? 'bg-slate-100 text-slate-600 border-slate-300'
                          : 'bg-sky-50 text-sky-800 border-sky-300'
                      }`}
                    >
                      {athlete.isDemo ? 'Sample' : 'Registered'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-slate-800">City:</span>{' '}
                    {athlete.city}
                  </p>
                  <p className="text-sm text-slate-700 mt-0.5">
                    <span className="font-semibold text-slate-800">Sport:</span>{' '}
                    {athlete.preferredSport}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onSelectAthlete(athlete)}
                    className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    View Profile Details &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
