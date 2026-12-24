import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createAthleteRecord,
  validateAthleteInput,
  ValidationErrors,
} from '../firebase/athletes';
import {
  ATHLETE_CONSTRAINTS,
  AthleteFormInput,
  AthleteProfile,
  EXPERIENCE_LEVELS,
  ExperienceLevel,
  INDIAN_STATES,
  PageRoute,
  SPORTS,
  SportName,
} from '../types';

interface RegisterPageProps {
  onRegistered: (athlete: AthleteProfile) => void;
  onNavigate: (page: PageRoute) => void;
}

const INITIAL_FORM: AthleteFormInput = {
  fullName: '',
  age: '',
  city: '',
  state: '',
  preferredSport: 'Athletics',
  experienceLevel: 'Beginner',
  contactInfo: '',
};

export function RegisterPage({ onRegistered, onNavigate }: RegisterPageProps) {
  const { user, authReady, signingIn, signInWithGoogle, authError } = useAuth();
  const [form, setForm] = useState<AthleteFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successAthlete, setSuccessAthlete] = useState<AthleteProfile | null>(
    null
  );

  const handleFieldChange = <K extends keyof AthleteFormInput>(
    field: K,
    value: AthleteFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessAthlete(null);

    if (!user) {
      setSubmitError('Please sign in with Google before submitting your profile.');
      return;
    }

    const validationErrors = validateAthleteInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please check the form fields highlighted below.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createAthleteRecord(form, user.uid);
      setSuccessAthlete(created);
      setForm(INITIAL_FORM);
      setErrors({});
      onRegistered(created);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save registration.';
      if (message.includes('Missing or insufficient permissions')) {
        setSubmitError(
          'Your registration could not be saved due to a database permission check. Make sure your Google email is verified and all fields are valid.'
        );
      } else {
        setSubmitError('Could not save athlete details. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white border border-slate-300 rounded p-6">
        <h1 className="text-2xl font-bold text-[#0f2b4c] mb-1">
          Athlete Registration
        </h1>
        <p className="text-sm text-slate-600 mb-5">
          Fill in your basic details to add your profile to the PLAYFIND
          directory. Your contact information is stored privately and only
          visible to you when signed in.
        </p>

        {!authReady ? (
          <div className="bg-slate-50 border border-slate-200 rounded p-4 text-sm text-slate-600 mb-5">
            Checking sign-in status...
          </div>
        ) : !user ? (
          <div className="bg-sky-50 border border-sky-300 rounded p-4 mb-5">
            <p className="text-sm font-semibold text-[#0f2b4c] mb-1">
              Sign in required to save registration
            </p>
            <p className="text-sm text-slate-700 mb-3">
              Please sign in with Google so your athlete record can be securely
              saved in the database and managed by you later.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 bg-sky-600 text-white text-sm font-semibold rounded hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign In with Google'}
            </button>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded px-4 py-2.5 text-xs text-slate-700 mb-5">
            Signed in as <strong>{user.displayName || user.email}</strong>
          </div>
        )}

        {(authError || submitError) && (
          <div
            role="alert"
            className="bg-red-50 border border-red-300 text-red-800 rounded p-3 text-sm mb-5"
          >
            {submitError || authError}
          </div>
        )}

        {successAthlete && (
          <div
            role="status"
            className="bg-green-50 border border-green-300 text-green-900 rounded p-4 text-sm mb-5"
          >
            <p className="font-semibold mb-1">
              Registration saved successfully!
            </p>
            <p className="mb-3">
              <strong>{successAthlete.fullName}</strong> ({successAthlete.city} —{' '}
              {successAthlete.preferredSport}) has been added to the Athlete
              Directory.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="px-3 py-1.5 bg-green-700 text-white text-xs font-semibold rounded hover:bg-green-800 cursor-pointer"
            >
              View in Athlete Directory
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-semibold text-[#0f2b4c] mb-1"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              maxLength={ATHLETE_CONSTRAINTS.fullNameMax}
              value={form.fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              placeholder="e.g. Rohan Deshmukh"
              className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                errors.fullName ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {errors.fullName && (
              <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="age"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                Age <span className="text-red-600">*</span>
              </label>
              <input
                id="age"
                type="number"
                min={ATHLETE_CONSTRAINTS.ageMin}
                max={ATHLETE_CONSTRAINTS.ageMax}
                value={form.age}
                onChange={(e) => handleFieldChange('age', e.target.value)}
                placeholder="e.g. 17"
                className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                  errors.age ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.age && (
                <p className="text-xs text-red-600 mt-1">{errors.age}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                City / Town <span className="text-red-600">*</span>
              </label>
              <input
                id="city"
                type="text"
                maxLength={ATHLETE_CONSTRAINTS.cityMax}
                value={form.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                placeholder="e.g. Wardha"
                className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                  errors.city ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-1">{errors.city}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="state"
              className="block text-sm font-semibold text-[#0f2b4c] mb-1"
            >
              State <span className="text-red-600">*</span>
            </label>
            <select
              id="state"
              value={form.state}
              onChange={(e) => handleFieldChange('state', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                errors.state ? 'border-red-500' : 'border-slate-300'
              }`}
            >
              <option value="">-- Select State --</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && (
              <p className="text-xs text-red-600 mt-1">{errors.state}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="preferredSport"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                Preferred Sport <span className="text-red-600">*</span>
              </label>
              <select
                id="preferredSport"
                value={form.preferredSport}
                onChange={(e) =>
                  handleFieldChange('preferredSport', e.target.value as SportName)
                }
                className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                  errors.preferredSport ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                {SPORTS.map((sport) => (
                  <option key={sport} value={sport}>
                    {sport}
                  </option>
                ))}
              </select>
              {errors.preferredSport && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.preferredSport}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="experienceLevel"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                Experience Level <span className="text-red-600">*</span>
              </label>
              <select
                id="experienceLevel"
                value={form.experienceLevel}
                onChange={(e) =>
                  handleFieldChange(
                    'experienceLevel',
                    e.target.value as ExperienceLevel
                  )
                }
                className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                  errors.experienceLevel ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                {EXPERIENCE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {errors.experienceLevel && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.experienceLevel}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="contactInfo"
              className="block text-sm font-semibold text-[#0f2b4c] mb-1"
            >
              Contact Information (Phone or Email){' '}
              <span className="text-red-600">*</span>
            </label>
            <input
              id="contactInfo"
              type="text"
              maxLength={ATHLETE_CONSTRAINTS.contactInfoMax}
              value={form.contactInfo}
              onChange={(e) => handleFieldChange('contactInfo', e.target.value)}
              placeholder="e.g. +91 98765 43210 or athlete@email.com"
              className={`w-full px-3 py-2 border rounded text-sm bg-white focus:outline-none focus:border-sky-600 ${
                errors.contactInfo ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            <p className="text-xs text-slate-500 mt-1">
              Kept private and not shown publicly to other visitors.
            </p>
            {errors.contactInfo && (
              <p className="text-xs text-red-600 mt-1">{errors.contactInfo}</p>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting || !user}
              className="px-5 py-2.5 bg-sky-600 text-white text-sm font-semibold rounded hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="px-4 py-2.5 bg-white text-slate-700 border border-slate-300 text-sm font-medium rounded hover:bg-slate-50 cursor-pointer"
            >
              View Directory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
