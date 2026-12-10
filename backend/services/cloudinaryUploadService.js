const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || ''
});

async function uploadToCloudinary(fileBuffer, options = {}) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return {
      provider: 'local-fallback',
      secureUrl: options.localFallbackUrl || '',
      publicId: options.localFallbackUrl || ''
    };
  }

  const uploadResult = await cloudinary.uploader.upload_stream({
    folder: options.folder || 'gotrip',
    resource_type: 'image'
  }, (error, result) => {
    if (error) {
      throw error;
    }

    return result;
  }).end(fileBuffer);

  return {
    provider: 'cloudinary',
    secureUrl: uploadResult.secure_url,
    publicId: uploadResult.public_id
  };
}

module.exports = {
  uploadToCloudinary
};
