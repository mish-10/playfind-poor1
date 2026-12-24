import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  deleteAthleteRecord,
  fetchAthleteContact,
  updateAthleteRecord,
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
  SPORTS,
  SportName,
} from '../types';

interface AthleteProfilePageProps {
  athlete: AthleteProfile | null;
  onBack: () => void;
  onUpdated: () => void;
  onDeleted: () => void;
}

export function AthleteProfilePage({
  athlete,
  onBack,
  onUpdated,
  onDeleted,
}: AthleteProfilePageProps) {
  const { user } = useAuth();
  const [privateContact, setPrivateContact] = useState<string | null>(null);
  const [loadingContact, setLoadingContact] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<AthleteFormInput | null>(null);
  const [editErrors, setEditErrors] = useState<ValidationErrors>({});
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner =
    Boolean(athlete) &&
    !athlete?.isDemo &&
    Boolean(user) &&
    user?.uid === athlete?.ownerUid;

  useEffect(() => {
    let active = true;
    setPrivateContact(null);
    setContactError(null);
    setIsEditing(false);
    setConfirmDelete(false);
    setActionError(null);
    setActionSuccess(null);

    if (athlete && !athlete.isDemo && user && user.uid === athlete.ownerUid) {
      setLoadingContact(true);
      fetchAthleteContact(athlete.id)
        .then((contact) => {
          if (active) {
            setPrivateContact(contact);
          }
        })
        .catch(() => {
          if (active) {
            setContactError('Unable to load private contact information.');
          }
        })
        .finally(() => {
          if (active) {
            setLoadingContact(false);
          }
        });
    }

    return () => {
      active = false;
    };
  }, [athlete, user]);

  if (!athlete) {
    return (
      <div className="bg-white border border-slate-300 rounded p-6 max-w-2xl mx-auto">
        <h1 className="text-xl font-bold text-[#0f2b4c] mb-2">
          Athlete Not Found
        </h1>
        <p className="text-sm text-slate-600 mb-4">
          The selected athlete profile could not be loaded.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 text-white text-sm font-semibold rounded hover:bg-sky-700 cursor-pointer"
        >
          <ArrowLeft size={15} />
          Back to Directory
        </button>
      </div>
    );
  }

  const startEditing = () => {
    setEditForm({
      fullName: athlete.fullName,
      age: String(athlete.age),
      city: athlete.city,
      state: athlete.state,
      preferredSport: athlete.preferredSport,
      experienceLevel: athlete.experienceLevel,
      contactInfo: privateContact ?? '',
    });
    setEditErrors({});
    setActionError(null);
    setActionSuccess(null);
    setIsEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editForm) return;
    setActionError(null);
    setActionSuccess(null);

    const validationErrors = validateAthleteInput(editForm);
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await updateAthleteRecord(athlete.id, editForm);
      setPrivateContact(editForm.contactInfo.trim());
      setIsEditing(false);
      setActionSuccess('Profile updated successfully.');
      onUpdated();
    } catch {
      setActionError('Could not update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      await deleteAthleteRecord(athlete.id);
      onDeleted();
    } catch {
      setActionError('Could not delete profile. Please try again.');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline cursor-pointer"
      >
        <ArrowLeft size={16} />
        Back to Athlete Directory
      </button>

      <div className="bg-white border border-slate-300 rounded p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-[#0f2b4c]">
                {athlete.fullName}
              </h1>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                  athlete.isDemo
                    ? 'bg-slate-100 text-slate-600 border-slate-300'
                    : 'bg-sky-50 text-sky-800 border-sky-300'
                }`}
              >
                {athlete.isDemo ? 'Sample Demonstration Profile' : 'Registered Athlete'}
              </span>
            </div>
            <p className="text-sm text-slate-600">
              {athlete.preferredSport} &middot; {athlete.city}, {athlete.state}
            </p>
          </div>

          {isOwner && !isEditing && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 border border-slate-300 text-xs font-semibold text-[#0f2b4c] rounded hover:bg-slate-200 cursor-pointer"
              >
                <Pencil size={13} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-red-300 text-xs font-semibold text-red-700 rounded hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="bg-red-50 border border-red-300 text-red-800 rounded p-3 text-sm mb-4"
          >
            {actionError}
          </div>
        )}

        {actionSuccess && (
          <div
            role="status"
            className="bg-green-50 border border-green-300 text-green-900 rounded p-3 text-sm mb-4"
          >
            {actionSuccess}
          </div>
        )}

        {confirmDelete && (
          <div className="bg-red-50 border border-red-300 rounded p-4 mb-5">
            <p className="text-sm font-semibold text-red-900 mb-2">
              Remove this athlete profile from the directory?
            </p>
            <p className="text-xs text-red-800 mb-3">
              This will permanently delete both the public listing and private
              contact record.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDelete()}
                className="px-3 py-1.5 bg-red-700 text-white text-xs font-semibold rounded hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 bg-white border border-slate-300 text-xs font-medium text-slate-700 rounded hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isEditing && editForm ? (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div>
              <label
                htmlFor="editFullName"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                Full Name
              </label>
              <input
                id="editFullName"
                type="text"
                maxLength={ATHLETE_CONSTRAINTS.fullNameMax}
                value={editForm.fullName}
                onChange={(e) =>
                  setEditForm({ ...editForm, fullName: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
              {editErrors.fullName && (
                <p className="text-xs text-red-600 mt-1">{editErrors.fullName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editAge"
                  className="block text-sm font-semibold text-[#0f2b4c] mb-1"
                >
                  Age
                </label>
                <input
                  id="editAge"
                  type="number"
                  min={ATHLETE_CONSTRAINTS.ageMin}
                  max={ATHLETE_CONSTRAINTS.ageMax}
                  value={editForm.age}
                  onChange={(e) =>
                    setEditForm({ ...editForm, age: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                />
                {editErrors.age && (
                  <p className="text-xs text-red-600 mt-1">{editErrors.age}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="editCity"
                  className="block text-sm font-semibold text-[#0f2b4c] mb-1"
                >
                  City / Town
                </label>
                <input
                  id="editCity"
                  type="text"
                  maxLength={ATHLETE_CONSTRAINTS.cityMax}
                  value={editForm.city}
                  onChange={(e) =>
                    setEditForm({ ...editForm, city: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                />
                {editErrors.city && (
                  <p className="text-xs text-red-600 mt-1">{editErrors.city}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="editState"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                State
              </label>
              <select
                id="editState"
                value={editForm.state}
                onChange={(e) =>
                  setEditForm({ ...editForm, state: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editSport"
                  className="block text-sm font-semibold text-[#0f2b4c] mb-1"
                >
                  Preferred Sport
                </label>
                <select
                  id="editSport"
                  value={editForm.preferredSport}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      preferredSport: e.target.value as SportName,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
                >
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="editLevel"
                  className="block text-sm font-semibold text-[#0f2b4c] mb-1"
                >
                  Experience Level
                </label>
                <select
                  id="editLevel"
                  value={editForm.experienceLevel}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      experienceLevel: e.target.value as ExperienceLevel,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
                >
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="editContact"
                className="block text-sm font-semibold text-[#0f2b4c] mb-1"
              >
                Private Contact Information
              </label>
              <input
                id="editContact"
                type="text"
                maxLength={ATHLETE_CONSTRAINTS.contactInfoMax}
                value={editForm.contactInfo}
                onChange={(e) =>
                  setEditForm({ ...editForm, contactInfo: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
              {editErrors.contactInfo && (
                <p className="text-xs text-red-600 mt-1">
                  {editErrors.contactInfo}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-sky-600 text-white text-sm font-semibold rounded hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-white border border-slate-300 text-sm text-slate-700 rounded hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-slate-200 text-sm">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">Full Name</dt>
              <dd className="sm:col-span-2 text-slate-700">{athlete.fullName}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">Age</dt>
              <dd className="sm:col-span-2 text-slate-700">{athlete.age} years</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">City / Town</dt>
              <dd className="sm:col-span-2 text-slate-700">{athlete.city}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">State</dt>
              <dd className="sm:col-span-2 text-slate-700">{athlete.state}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">Preferred Sport</dt>
              <dd className="sm:col-span-2 text-slate-700">
                {athlete.preferredSport}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">Experience Level</dt>
              <dd className="sm:col-span-2 text-slate-700">
                {athlete.experienceLevel}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="font-semibold text-[#0f2b4c]">Contact Details</dt>
              <dd className="sm:col-span-2 text-slate-700">
                {athlete.isDemo ? (
                  <span className="text-slate-600">
                    {athlete.demoContactNote}
                  </span>
                ) : isOwner ? (
                  loadingContact ? (
                    <span className="text-slate-500">Loading...</span>
                  ) : contactError ? (
                    <span className="text-red-600">{contactError}</span>
                  ) : (
                    <span>{privateContact ?? 'Not provided'}</span>
                  )
                ) : (
                  <span className="text-slate-500">
                    Kept private. Only visible to the athlete who created this
                    profile.
                  </span>
                )}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
