import { Types } from "mongoose";

export type UserRoleType = "CUSTOMER" | "PROVIDER" | "ADMIN";

export type UserType = {
  _id: string;
  avatar?: string;
  name: string;
  email: string;
  password?: string;
  role: UserRoleType;
  isBlocked: boolean;
};

export type ProviderApplicationInput = {
  bio: string;
  skills: string[];
  experienceYears: number;
  hourlyRate?: number;
  city: string;
  address?: string;
  nidNumber: string;
  /** uploaded via multipart/form-data */
  nidImage: File;
  /** optional */
  certificate?: File | null;
};

export type ProviderStatus = "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";

export interface ProviderProfile extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  categoryId: Types.ObjectId;
  bio?: string;
  skills: string[];
  experienceYears: number;
  hourlyRate?: number;
  city: string;
  address?: string;
  nidNumber: string;
  nidImageUrl: string;
  certificateUrl?: string;
  status: ProviderStatus;
  ratingAvg: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}
