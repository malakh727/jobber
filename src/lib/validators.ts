import { z } from 'zod';

export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_CV_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const ACCEPTED_CV_EXTENSIONS = /\.(pdf|docx)$/i;

export function isAcceptedCvFile(file: File): boolean {
  return ACCEPTED_CV_MIME_TYPES.includes(file.type) || ACCEPTED_CV_EXTENSIONS.test(file.name);
}

export const applyFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().min(1, 'Enter your email address').email('Enter a valid email address'),
  phone: z.string().trim().optional(),
  cv: z
    .instanceof(File, { message: 'Upload your CV' })
    .refine((file) => file.size <= MAX_CV_SIZE_BYTES, 'File must be under 5 MB')
    .refine(isAcceptedCvFile, 'Only PDF or DOCX files are supported'),
  coverNote: z.string().trim().max(2000, 'Cover note is too long').optional(),
});

export type ApplyFormValues = z.infer<typeof applyFormSchema>;
