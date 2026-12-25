import { z } from "zod";
import type { RoleCode } from "../../../../shared/types/auth";
import { ROLE_TEMPLATES } from "../../../../shared/utils/permissions";

const ROLE_CODES = ROLE_TEMPLATES.map((t) => t.name) as [RoleCode, ...RoleCode[]];

export const createUserSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid institutional email"),
  employeeNumber: z.string().trim().min(1, "Employee number is required"),
  designation: z.string().trim().min(1, "Designation is required"),
  department: z.string().min(1, "Department is required"),
  phone: z.string().trim().min(1, "Phone number is required"),
  role: z.enum(ROLE_CODES, { message: "Select the user's role" }),
  permissionIds: z
    .array(z.string())
    .min(1, "Select at least one permission"),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
