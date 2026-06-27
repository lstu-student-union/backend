import 'dotenv/config'
import {PrismaPg} from "@prisma/adapter-pg";
import {PrismaClient} from "./generated/prisma/client";

const adapter = new PrismaPg(`${process.env.DATABASE_URL}`);
export const prisma = new PrismaClient({
    adapter,
    omit: { profile: { profile_hash_pass: true } },
});