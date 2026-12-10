import api from './api';
import { UserRole } from '../types';

type UploadResponse = {
  success: boolean;
  data: {
    filename: string;
    path: string;
  };
};

const baseUrl = api.defaults.baseURL?.replace(/\/api\/?$/, '') ?? '';

function getProfileEndpoint(role: UserRole) {
  switch (role) {
    case 'driver':
      return '/driver/profile';
    case 'guide':
      return '/guide/profile';
    default:
      return '/traveller/profile';
  }
}

function normalizeProfileUpdate(role: UserRole, payload: Record<string, unknown>) {
  const update: Record<string, unknown> = {};

  if (payload.fullName) {
    update.fullName = payload.fullName;
  }

  if (payload.phoneNumber) {
    update.phoneNumber = payload.phoneNumber;
  }

  if (payload.photoPath) {
    if (role === 'traveller') {
      update.profilePicture = payload.photoPath;
    } else {
      update.profileImage = payload.photoPath;
    }
  }

  if (role === 'traveller') {
    if (payload.preferredLanguage) {
      update.preferredLanguage = payload.preferredLanguage;
    }

    if (payload.bio) {
      update.bio = payload.bio;
    }
  }

  if (role === 'driver') {
    if (payload.vehicleNumber) {
      update.vehicleNumber = payload.vehicleNumber;
    }

    if (payload.vehicleType) {
      update.vehicleType = payload.vehicleType;
    }

    if (payload.licenseNumber) {
      update.licenseNumber = payload.licenseNumber;
    }
  }

  if (role === 'guide') {
    if (payload.languages) {
      update.languages = payload.languages;
    }

    if (payload.experience !== undefined) {
      update.experience = payload.experience;
    }

    if (payload.governmentId) {
      update.governmentId = payload.governmentId;
    }

    if (payload.bio) {
      update.bio = payload.bio;
    }
  }

  return update;
}

export const profileService = {
  getProfile: async (role: UserRole) => api.get(getProfileEndpoint(role)),
  updateProfile: async (role: UserRole, payload: Record<string, unknown>) =>
    api.put(getProfileEndpoint(role), normalizeProfileUpdate(role, payload)),
  uploadProfileImage: async (formData: FormData) =>
    api.post<UploadResponse>('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
};

export function getUploadUrl(path: string) {
  if (!path) {
    return path;
  }

  if (path.startsWith('/uploads')) {
    return `${baseUrl}${path}`;
  }

  return path;
}
