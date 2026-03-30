export type OpportunityType = 'vacancy' | 'internship' | 'mentorship' | 'event';
export type WorkFormat = 'office' | 'hybrid' | 'remote' | 'online';
export type EmploymentType = 'full' | 'part' | 'project';
export type SkillLevel = 'intern' | 'junior' | 'middle' | 'senior';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'reserve';
export type OpportunityStatus = 'active' | 'closed' | 'planned';
export type UserRole = 'applicant' | 'employer' | 'curator';

export interface Salary {
  min?: number;
  max?: number;
  currency: string;
}

export interface Location {
  address?: string;
  city: string;
  lat: number;
  lng: number;
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  companyId: string;
  type: OpportunityType;
  workFormat: WorkFormat;
  location: Location;
  salary?: Salary;
  publishedAt: string;
  deadline?: string;
  eventDate?: string;
  tags: string[];
  skills: string[];
  level?: SkillLevel;
  employmentType?: EmploymentType;
  contacts: string;
  website?: string;
  status: OpportunityStatus;
  imageUrl?: string;
}

export interface Company {
  id: string;
  name: string;
  description: string;
  industry: string;
  website: string;
  socials: string[];
  logoUrl?: string;
  verified: boolean;
  userId: string;
  inn?: string;
  officialEmail?: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  isAdmin?: boolean;
}

export interface Application {
  id: string;
  opportunityId: string;
  applicantId: string;
  appliedAt: string;
  status: ApplicationStatus;
  coverLetter?: string;
}

export interface ApplicantProfile {
  userId: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  university: string;
  course?: number;
  graduationYear?: number;
  skills: string[];
  experience: string;
  repos: string[];
  resumeUrl?: string;
  favorites: string[];
  contacts: string[];
  privacy: {
    showProfile: boolean;
    showApplications: boolean;
    showResume: boolean;
  };
}
