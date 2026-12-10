const env = import.meta.env;
const configuredApiUrl = (env.VITE_API_URL as string | undefined) || 'https://api.gotripindia.com/api';
const apiUrl = (configuredApiUrl.startsWith('http') ? configuredApiUrl : `https://${configuredApiUrl}`).replace(/\/+$/, '');

export const appConfig = {
  apiUrl: apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`,
  imageUrl: (env.VITE_IMAGE_URL as string | undefined) || 'https://images.gotripindia.com',
  googleMapsApiKey: (env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '',
  razorpayKeyId: (env.VITE_RAZORPAY_KEY_ID as string | undefined) || ''
} as const;

export default appConfig;
