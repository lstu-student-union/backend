import { CreateInstituteDto } from "./dtos/create-institute.dto";
import { prisma } from "../../prisma";
import { UpdateInstituteDto } from "./dtos/update-institute.dto";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { HttpError } from "../../shared/errors/HttpError";
import { StatusCodes } from "http-status-codes";
import { GetInstitutesQueryDTO } from "./dtos/get-institutes-query.dto";
import { instituteWhereInput } from "../../generated/prisma/models/institute";

export class InstituteService {
    static async create(dto: CreateInstituteDto) {
        return prisma.institute.create({
            data: {
                institute_full_name: dto.full_name,
                institute_short_name: dto.short_name,
                ...(dto.create_prof_bureau ? {
                    profbureau: {
                        create: {
                            profbureau_name: `Профбюро ${dto.short_name}`,
                        }
                    }
                } : {})
            }
        })
    }

    static async update(id: number, dto: UpdateInstituteDto) {
        try {
            return await prisma.institute.update({
                where: { institute_id: id },
                data: {
                    institute_full_name: dto.full_name || undefined,
                    institute_short_name: dto.short_name || undefined,
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Институт с id=${id} не найден`);
            }
            throw error;
        }
    }

    static async delete(id: number) {
        try {
            return await prisma.institute.delete({
                where: { institute_id: id },
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Институт с id=${id} не найден`);
            }
            throw error;
        }
    }

    static async getAll(dto: GetInstitutesQueryDTO) {
        const page = Number(dto.page) || 1;
        const limit = Number(dto.limit) || 25;
        const { search, institutes, sortBy } = dto;

        const skip = (page - 1) * limit;
        const take = limit;

        const where: instituteWhereInput = {};

        if (institutes) {
            const inst_ids = Array.isArray(institutes) ? institutes : [institutes].filter(Boolean);
            if (inst_ids.length > 0) {
                where.institute_id = { in: inst_ids.map(Number) };
            }
        }

        if (search) {
            where.OR = [
                {
                    institute_full_name: {
                        contains: search,
                        mode: 'insensitive',
                    },
                },
                {
                    institute_short_name: {
                        contains: search,
                        mode: 'insensitive',
                    },
                },
            ];
        }

        const [data, total] = await prisma.$transaction([
            prisma.institute.findMany({
                where,
                skip,
                take,
            }),
            prisma.institute.count({ where })
        ]);

        return {
            data,
            meta: {
                totalCount: total,
                page,
                limit,
                totalPages: Math.ceil(total / take),
            }
        };
    }

    static async getOne(id: number) {
        try {
            return await prisma.institute.findUniqueOrThrow({
                where: { institute_id: id },
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Институт с id=${id} не найден`);
            }
            throw error;
        }
    }
}