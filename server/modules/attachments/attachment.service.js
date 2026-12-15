import crypto from 'crypto';
import path from 'path';
import Attachment from '../../models/Attachment.js';
import ApiError from '../../utils/ApiError.js';

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf', 'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export const upload = async (orgId, userId, ticketId, file) => {
  if (!file) throw new ApiError(400, 'No file provided');

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new ApiError(400, `File type ${file.mimetype} is not allowed`);
  }

  if (file.size > MAX_SIZE) {
    throw new ApiError(400, 'File exceeds maximum allowed size of 10 MB');
  }

  // Generate a safe storage key — never use client-supplied filename
  const ext = path.extname(file.originalname).toLowerCase();
  const storageKey = `${orgId}/${ticketId}/${crypto.randomUUID()}${ext}`;

  // TODO: Upload file.buffer to object storage (S3 / Cloudflare R2) using storageKey
  // const storageUrl = await objectStorageClient.upload(storageKey, file.buffer, file.mimetype);

  const attachment = await Attachment.create({
    organizationId: orgId,
    ticketId,
    uploadedBy: userId,
    storageKey,
    fileName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  });

  return attachment;
};
