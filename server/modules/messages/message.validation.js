import { z } from 'zod';
import { MESSAGE_TYPE } from '../../config/constants.js';

export const addMessageSchema = z.object({
  content: z.string().min(1).max(10000).trim(),
  messageType: z.enum(Object.values(MESSAGE_TYPE)).default(MESSAGE_TYPE.PUBLIC),
});
