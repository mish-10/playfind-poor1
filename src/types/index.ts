export const SPORTS = [
  'Athletics',
  'Football',
  'Cricket',
  'Basketball',
  'Volleyball',
  'Badminton',
] as const;

export type SportName = (typeof SPORTS)[number];

export const EXPERIENCE_LEVELS = [
  'Beginner',
  'Intermediate',
  'District Level',
  'State Level',
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Chandigarh',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Puducherry',
] as const;

export const ATHLETE_CONSTRAINTS = {
  fullNameMin: 2,
  fullNameMax: 80,
  ageMin: 5,
  ageMax: 65,
  cityMin: 2,
  cityMax: 60,
  stateMin: 2,
  stateMax: 60,
  contactInfoMin: 5,
  contactInfoMax: 120,
  ownerUidMax: 128,
  ownerUidPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface AthleteProfile {
  id: string;
  fullName: string;
  age: number;
  city: string;
  state: string;
  preferredSport: SportName;
  experienceLevel: ExperienceLevel;
  isPublic: boolean;
  isDemo: boolean;
  ownerUid: string;
  createdAtMs: number;
  updatedAtMs: number;
  demoContactNote?: string;
}

export interface AthleteFormInput {
  fullName: string;
  age: string;
  city: string;
  state: string;
  preferredSport: SportName;
  experienceLevel: ExperienceLevel;
  contactInfo: string;
}

export interface SportCategory {
  name: SportName;
  shortDescription: string;
  details: string;
  typicalAgeGroup: string;
  equipmentNote: string;
}

export interface OpportunityListing {
  id: string;
  academyName: string;
  city: string;
  state: string;
  sport: SportName;
  description: string;
  contactInfo: string;
  timings: string;
  isDemo: true;
}

export type PageRoute =
  | 'home'
  | 'register'
  | 'directory'
  | 'profile'
  | 'sports'
  | 'opportunities';
