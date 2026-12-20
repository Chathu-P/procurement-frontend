import { z } from "zod";

export const createUserSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Enter a valid institutional email"),
    employeeNumber: z.string().min(1, "Employee number is required"),
    designation: z.string().min(1, "Designation is required"),
    department: z.string().min(1, "Department is required"),
    phone: z.string().optional(),
    initialPassword: z
      .string()
      .min(12, "Temporary password must be at least 12 characters"),
    confirmInitialPassword: z.string().min(1, "Confirm the temporary password"),
    permissionIds: z.array(z.string()),
  })
  .refine((value) => value.initialPassword === value.confirmInitialPassword, {
    path: ["confirmInitialPassword"],
    message: "Passwords do not match",
  });

export type CreateUserInput = z.infer<typeof createUserSchema>;
