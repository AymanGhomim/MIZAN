import {z} from 'zod';
export const account=z.object({name:z.string().trim().min(1).max(60),num:z.string().regex(/^\d{4}$/)});
