import { API_BASE_URL } from "../services/api";

// Cloudinary photos are stored as absolute URLs; locally stored photos as
// "/uploads/..." paths served by the API. Only the latter need the API host.
export const resolvePhotoUrl = (photoUrl) => {
  if (!photoUrl) return null;
  return /^https?:\/\//i.test(photoUrl) ? photoUrl : `${API_BASE_URL}${photoUrl}`;
};
