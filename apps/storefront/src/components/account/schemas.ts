import type { z } from "zod";
import { changePasswordSchema, profileSchema } from "@repo/shared";
export { changePasswordSchema, profileSchema };
export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
