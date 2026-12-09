import type {
  AssetsStatus,
  EducationStatus,
  Gender,
  IncomeRange,
  JobStatus,
  LifestyleHabit,
  ManagedBy,
  MaritalStatus,
  QualificationStatus,
  RelationshipStatus,
  SiblingRelationship,
} from './ProfileEnums';

/** A photo as the member edits it. isBlurred marks it private. */
export interface ProfilePhoto {
  uri: string;
  isBlurred: boolean;
}

/**
 * A photo as a viewer receives it. A private photo the viewer may not see arrives locked,
 * with no uri at all: the backend never sends the link, so nothing here hides it.
 */
export interface ViewedPhoto {
  uri: string | null;
  isBlurred: boolean;
  isLocked: boolean;
}

/**
 * Why the viewer can or can't see one gated part of a profile, as decided by the backend's
 * ProfileAccessPolicy. The app never unlocks anything itself; this only picks the message.
 */
export type AccessState = 'unlocked' | 'connectionRequired' | 'subscriptionRequired' | 'notShared';

export interface ProfileAccess {
  /** The viewer holds a paid (Gold) membership. */
  viewerIsPaid: boolean;
  /** Family, lifestyle and assets details. */
  details: AccessState;
  privatePhotos: AccessState;
  contact: AccessState;
  messaging: AccessState;
}

export interface BasicInfo {
  gender: Gender;
  race: string;
  religion: string;
  caste: string;
  dateOfBirthMasked: string;
  maritalStatus: MaritalStatus;
  heightLabel: string;
}

export interface Education {
  qualification: EducationStatus;
  qualificationStatus: QualificationStatus;
}

export interface Profession {
  jobStatus: JobStatus;
  occupation: string;
  incomeRange: IncomeRange;
}

export interface Residency {
  city: string;
  district: string;
  country: string;
}

export interface Sibling {
  relationship: SiblingRelationship;
  maritalStatus: MaritalStatus;
  occupation?: string;
}

export interface Family {
  fatherOccupation?: string;
  motherOccupation?: string;
  siblingCount: number;
  siblings: Sibling[];
}

export interface Lifestyle {
  smoking: LifestyleHabit;
  alcohol: LifestyleHabit;
}

export interface Assets {
  status: AssetsStatus;
}

export interface Verification {
  phoneVerified: boolean;
  emailVerified: boolean;
  identityVerified: boolean;
  photoVerified: boolean;
  professionVerified: boolean;
  educationVerified: boolean;
}

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  photos: ViewedPhoto[];
  age: number;
  city: string;
  lastActiveLabel: string;
  managedBy: ManagedBy | null;
  isFavourite: boolean;
  relationshipStatus: RelationshipStatus;
  basicInfo: BasicInfo;
  education: Education;
  profession: Profession;
  residency: Residency;
  /** Null when access.details isn't unlocked for the viewer. */
  family: Family | null;
  lifestyle: Lifestyle | null;
  assets: Assets | null;
  hobbies: string[];
  interests: string[];
  verification: Verification;
  aboutMe?: string;
  isGold: boolean;
  isOnline: boolean;
  /** The viewer has blocked this profile (they can still open it to unblock). */
  isBlocked: boolean;
  /** Present only when access.contact is unlocked (always, if set, on your own profile). */
  contactPhoneNumber: string | null;
  /** Your own profile only (null for anyone else's): connections may see your number. */
  showContactToConnections: boolean | null;
  access: ProfileAccess;
}

/** Your own profile is the only one that reports the contact privacy setting. */
export function isOwnProfile(profile: Pick<Profile, 'showContactToConnections'>): boolean {
  return profile.showContactToConnections !== null;
}

export function getFullName(profile: Pick<Profile, 'firstName' | 'lastName'>): string {
  return `${profile.firstName} ${profile.lastName}`.trim();
}

/**
 * Whether the member has filled in their own profile, as opposed to still sitting on the
 * blank placeholder the backend seeds on first access (see ProfileService.GetByUserIdAsync).
 */
export function isProfileCreated(profile: Pick<Profile, 'basicInfo'>): boolean {
  const { race, religion, caste, heightLabel } = profile.basicInfo;
  return [race, religion, caste, heightLabel].every((value) => value.trim().length > 0);
}

export interface SiblingUpdate {
  relationship: SiblingRelationship;
  maritalStatus: MaritalStatus;
  occupation?: string;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  managedBy?: ManagedBy;
  aboutMe?: string;
  hobbies?: string[];
  interests?: string[];
  photos?: ProfilePhoto[];
  basicInfo?: Partial<Omit<BasicInfo, 'dateOfBirthMasked'>>;
  education?: Partial<Education>;
  profession?: Partial<Profession>;
  residency?: Partial<Residency>;
  family?: {
    fatherOccupation?: string;
    motherOccupation?: string;
    siblingCount?: number;
    siblings?: SiblingUpdate[];
  };
  lifestyle?: Partial<Lifestyle>;
  assets?: Partial<Assets>;
  /** An empty phoneNumber clears it. */
  contact?: {
    phoneNumber?: string;
    showToConnections?: boolean;
  };
}

export interface CreateProfileInput {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}
