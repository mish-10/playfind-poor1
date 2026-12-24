import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { DEMO_ATHLETES } from './data/demoAthletes';
import { fetchPublicAthletes } from './firebase/athletes';
import { AthleteProfilePage } from './pages/AthleteProfilePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { HomePage } from './pages/HomePage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { RegisterPage } from './pages/RegisterPage';
import { SportsPage } from './pages/SportsPage';
import { AthleteProfile, PageRoute, SportName } from './types';

function parseHashRoute(): { page: PageRoute; athleteId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('profile/')) {
    const id = hash.slice('profile/'.length).trim();
    return { page: 'profile', athleteId: id || null };
  }
  switch (hash) {
    case 'register':
    case 'directory':
    case 'sports':
    case 'opportunities':
      return { page: hash, athleteId: null };
    default:
      return { page: 'home', athleteId: null };
  }
}

function PlayfindApp() {
  const initialRoute = parseHashRoute();
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(
    initialRoute.athleteId
  );
  const [directorySportFilter, setDirectorySportFilter] = useState<
    SportName | ''
  >('');
  const [opportunitySportFilter, setOpportunitySportFilter] = useState<
    SportName | ''
  >('');

  const [registeredAthletes, setRegisteredAthletes] = useState<
    AthleteProfile[]
  >([]);
  const [loadingAthletes, setLoadingAthletes] = useState(true);
  const [athletesError, setAthletesError] = useState<string | null>(null);

  const loadAthletes = useCallback(async () => {
    setLoadingAthletes(true);
    setAthletesError(null);
    try {
      const records = await fetchPublicAthletes();
      setRegisteredAthletes(records);
    } catch {
      setAthletesError(
        'Could not fetch live registered athletes from the database.'
      );
    } finally {
      setLoadingAthletes(false);
    }
  }, []);

  useEffect(() => {
    void loadAthletes();
  }, [loadAthletes]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      setCurrentPage(parsed.page);
      setSelectedAthleteId(parsed.athleteId);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const allAthletes = useMemo(
    () => [...registeredAthletes, ...DEMO_ATHLETES],
    [registeredAthletes]
  );

  const selectedAthlete = useMemo(() => {
    if (!selectedAthleteId) return null;
    return allAthletes.find((a) => a.id === selectedAthleteId) ?? null;
  }, [allAthletes, selectedAthleteId]);

  const navigate = (page: PageRoute) => {
    setCurrentPage(page);
    if (page !== 'profile') {
      setSelectedAthleteId(null);
    }
    if (page === 'directory') {
      setDirectorySportFilter('');
    }
    if (page === 'opportunities') {
      setOpportunitySportFilter('');
    }
    window.location.hash = page === 'home' ? '' : `#/${page}`;
    window.scrollTo({ top: 0 });
  };

  const handleBrowseAthletesBySport = (sport: SportName) => {
    setDirectorySportFilter(sport);
    setCurrentPage('directory');
    setSelectedAthleteId(null);
    window.location.hash = '#/directory';
    window.scrollTo({ top: 0 });
  };

  const handleBrowseOpportunitiesBySport = (sport: SportName) => {
    setOpportunitySportFilter(sport);
    setCurrentPage('opportunities');
    setSelectedAthleteId(null);
    window.location.hash = '#/opportunities';
    window.scrollTo({ top: 0 });
  };

  const handleSelectAthlete = (athlete: AthleteProfile) => {
    setSelectedAthleteId(athlete.id);
    setCurrentPage('profile');
    window.location.hash = `#/profile/${athlete.id}`;
    window.scrollTo({ top: 0 });
  };

  const handleAthleteRegistered = (athlete: AthleteProfile) => {
    setRegisteredAthletes((prev) => [
      athlete,
      ...prev.filter((item) => item.id !== athlete.id),
    ]);
  };

  const handleAthleteDeleted = () => {
    setRegisteredAthletes((prev) =>
      prev.filter((item) => item.id !== selectedAthleteId)
    );
    navigate('directory');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800">
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onBrowseSport={handleBrowseAthletesBySport}
          />
        )}

        {currentPage === 'register' && (
          <RegisterPage
            onRegistered={handleAthleteRegistered}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'directory' && (
          <DirectoryPage
            athletes={allAthletes}
            loading={loadingAthletes}
            loadError={athletesError}
            initialSportFilter={directorySportFilter}
            onRefresh={() => void loadAthletes()}
            onSelectAthlete={handleSelectAthlete}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'profile' && (
          <AthleteProfilePage
            athlete={selectedAthlete}
            onBack={() => navigate('directory')}
            onUpdated={() => void loadAthletes()}
            onDeleted={handleAthleteDeleted}
          />
        )}

        {currentPage === 'sports' && (
          <SportsPage
            onViewAthletes={handleBrowseAthletesBySport}
            onViewOpportunities={handleBrowseOpportunitiesBySport}
          />
        )}

        {currentPage === 'opportunities' && (
          <OpportunitiesPage initialSportFilter={opportunitySportFilter} />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PlayfindApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
