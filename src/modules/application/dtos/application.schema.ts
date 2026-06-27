import {z} from "zod";
import {application_status} from "../../../generated/prisma/enums";

export const getApplicationsSchema = {
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().max(100).default(10),
        search: z.string().trim().min(1).optional(),

        statuses: z.preprocess((val) => {
            if (!val) return [];

            if (typeof val === "string") return val.split(',').map(s => s.trim());

            if (Array.isArray(val)) return val;

            return val;
        }, z.array(z.enum(application_status)).min(1)).optional()
    })
}

export type GetApplicationQueryDto = z.infer<typeof getApplicationsSchema>;