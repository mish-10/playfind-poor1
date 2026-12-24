import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ATHLETE_CONSTRAINTS,
  AthleteFormInput,
  AthleteProfile,
  EXPERIENCE_LEVELS,
  ExperienceLevel,
  SPORTS,
  SportName,
} from '../types';
import { db, handleFirestoreError, OperationType } from './config';

export interface ValidationErrors {
  fullName?: string;
  age?: string;
  city?: string;
  state?: string;
  preferredSport?: string;
  experienceLevel?: string;
  contactInfo?: string;
}

export function validateAthleteInput(input: AthleteFormInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const fullName = input.fullName.trim();
  const city = input.city.trim();
  const state = input.state.trim();
  const contactInfo = input.contactInfo.trim();
  const parsedAge = Number(input.age.trim());

  if (
    fullName.length < ATHLETE_CONSTRAINTS.fullNameMin ||
    fullName.length > ATHLETE_CONSTRAINTS.fullNameMax
  ) {
    errors.fullName = `Full name must be between ${ATHLETE_CONSTRAINTS.fullNameMin} and ${ATHLETE_CONSTRAINTS.fullNameMax} characters.`;
  }

  if (
    input.age.trim() === '' ||
    !Number.isInteger(parsedAge) ||
    parsedAge < ATHLETE_CONSTRAINTS.ageMin ||
    parsedAge > ATHLETE_CONSTRAINTS.ageMax
  ) {
    errors.age = `Please enter a valid age between ${ATHLETE_CONSTRAINTS.ageMin} and ${ATHLETE_CONSTRAINTS.ageMax}.`;
  }

  if (
    city.length < ATHLETE_CONSTRAINTS.cityMin ||
    city.length > ATHLETE_CONSTRAINTS.cityMax
  ) {
    errors.city = `City must be between ${ATHLETE_CONSTRAINTS.cityMin} and ${ATHLETE_CONSTRAINTS.cityMax} characters.`;
  }

  if (
    state.length < ATHLETE_CONSTRAINTS.stateMin ||
    state.length > ATHLETE_CONSTRAINTS.stateMax
  ) {
    errors.state = `State must be between ${ATHLETE_CONSTRAINTS.stateMin} and ${ATHLETE_CONSTRAINTS.stateMax} characters.`;
  }

  if (!SPORTS.includes(input.preferredSport)) {
    errors.preferredSport = 'Please select a valid preferred sport.';
  }

  if (!EXPERIENCE_LEVELS.includes(input.experienceLevel)) {
    errors.experienceLevel = 'Please select a valid experience level.';
  }

  if (
    contactInfo.length < ATHLETE_CONSTRAINTS.contactInfoMin ||
    contactInfo.length > ATHLETE_CONSTRAINTS.contactInfoMax
  ) {
    errors.contactInfo = `Contact information must be between ${ATHLETE_CONSTRAINTS.contactInfoMin} and ${ATHLETE_CONSTRAINTS.contactInfoMax} characters.`;
  }

  return errors;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

function mapDocToAthlete(id: string, data: Record<string, unknown>): AthleteProfile {
  return {
    id,
    fullName: String(data.fullName ?? ''),
    age: Number(data.age ?? 0),
    city: String(data.city ?? ''),
    state: String(data.state ?? ''),
    preferredSport: data.preferredSport as SportName,
    experienceLevel: data.experienceLevel as ExperienceLevel,
    isPublic: Boolean(data.isPublic),
    isDemo: Boolean(data.isDemo),
    ownerUid: String(data.ownerUid ?? ''),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function fetchPublicAthletes(): Promise<AthleteProfile[]> {
  const path = 'athletes';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const records = snapshot.docs.map((d) =>
      mapDocToAthlete(d.id, d.data() as Record<string, unknown>)
    );
    records.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAthleteById(athleteId: string): Promise<AthleteProfile | null> {
  const path = `athletes/${athleteId}`;
  try {
    const snap = await getDoc(doc(db, 'athletes', athleteId));
    if (!snap.exists()) {
      return null;
    }
    return mapDocToAthlete(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAthleteContact(athleteId: string): Promise<string | null> {
  const path = `athletes/${athleteId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'athletes', athleteId, 'private', 'contact'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data() as { contactInfo?: string };
    return typeof data.contactInfo === 'string' ? data.contactInfo : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createAthleteRecord(
  input: AthleteFormInput,
  ownerUid: string
): Promise<AthleteProfile> {
  const validationErrors = validateAthleteInput(input);
  if (Object.keys(validationErrors).length > 0) {
    throw new Error('Please fix the highlighted form errors before submitting.');
  }
  if (!ATHLETE_CONSTRAINTS.ownerUidPattern.test(ownerUid)) {
    throw new Error('Invalid user account identifier.');
  }

  const athleteRef = doc(collection(db, 'athletes'));
  const contactRef = doc(db, 'athletes', athleteRef.id, 'private', 'contact');
  const fullName = input.fullName.trim();
  const age = Number(input.age.trim());
  const city = input.city.trim();
  const state = input.state.trim();
  const contactInfo = input.contactInfo.trim();

  try {
    const batch = writeBatch(db);
    batch.set(athleteRef, {
      fullName,
      age,
      city,
      state,
      preferredSport: input.preferredSport,
      experienceLevel: input.experienceLevel,
      isPublic: true,
      isDemo: false,
      ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(contactRef, {
      contactInfo,
      ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    const now = Date.now();
    return {
      id: athleteRef.id,
      fullName,
      age,
      city,
      state,
      preferredSport: input.preferredSport,
      experienceLevel: input.experienceLevel,
      isPublic: true,
      isDemo: false,
      ownerUid,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `athletes/${athleteRef.id}`);
  }
}

export async function updateAthleteRecord(
  athleteId: string,
  input: AthleteFormInput
): Promise<void> {
  const validationErrors = validateAthleteInput(input);
  if (Object.keys(validationErrors).length > 0) {
    throw new Error('Please fix the highlighted form errors before saving.');
  }

  const athleteRef = doc(db, 'athletes', athleteId);
  const contactRef = doc(db, 'athletes', athleteId, 'private', 'contact');

  try {
    const batch = writeBatch(db);
    batch.update(athleteRef, {
      fullName: input.fullName.trim(),
      age: Number(input.age.trim()),
      city: input.city.trim(),
      state: input.state.trim(),
      preferredSport: input.preferredSport,
      experienceLevel: input.experienceLevel,
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
    batch.update(contactRef, {
      contactInfo: input.contactInfo.trim(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `athletes/${athleteId}`);
  }
}

export async function deleteAthleteRecord(athleteId: string): Promise<void> {
  const athleteRef = doc(db, 'athletes', athleteId);
  const contactRef = doc(db, 'athletes', athleteId, 'private', 'contact');

  try {
    const batch = writeBatch(db);
    batch.delete(contactRef);
    batch.delete(athleteRef);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `athletes/${athleteId}`);
  }
}
