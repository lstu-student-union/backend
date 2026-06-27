import { CreateStudentDto } from "./dtos/create-student.dto";
import { prisma } from "../../prisma";
import { UpdateStudentDto } from "./dtos/update-student.dto";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { HttpError } from "../../shared/errors/HttpError";
import { StatusCodes } from "http-status-codes";
import { application_status } from "../../generated/prisma/enums";
import { GetStudentsQueryDto } from "./dtos/get-students-query.dto";
import {profileWhereInput} from "../../generated/prisma/models/profile";
import {RatingService} from "../raiting/rating.service";

export class StudentService {
    static async create(dto: CreateStudentDto) {
        return prisma.profile.create({
            data: {
                student: {
                    create: {
                        student_first_name: dto.student_first_name,
                        student_last_name: dto.student_last_name,
                        student_middle_name: dto.student_middle_name || undefined,
                        student_direction: dto.student_direction,
                        institute: { connect: { institute_id: dto.institute_id } }
                    }
                },
                profile_mail: dto.profile_mail,
                profile_phone: dto.profile_phone,
                profile_hash_pass: dto.password,
            },
            include: { student: true }
        });
    }

    static async update(id: number, dto: UpdateStudentDto) {
        try {
            return await prisma.profile.update({
                where: { profile_id: id },
                data: {
                    student: {
                        update: {
                            student_first_name: dto.first_name || undefined,
                            student_last_name: dto.last_name || undefined,
                            student_middle_name: dto.middle_name || undefined,
                            student_direction: dto.direction || undefined,
                            institute_id: dto.institute_id || undefined
                        }
                    },
                    profile_mail: dto.email || undefined,
                    profile_phone: dto.phone || undefined,
                },
                include: { student: true }
            });
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Пользователь с id=${id} не найден`);
            }
            throw error;
        }
    }

    static async toggleAdmin(id: number) {
        try {
            const currentProfile = await prisma.profile.findUniqueOrThrow({
                where: { profile_id: id },
                select: { profile_role: true }
            });

            // Корректно переключаем роль пользователя
            const nextRole = currentProfile.profile_role === 'admin' ? 'student' : 'admin';

            return await prisma.profile.update({
                where: { profile_id: id },
                data: {
                    profile_role: nextRole
                },
                include: { student: true }
            });
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Пользователь с id=${id} не найден`);
            }
            throw error;
        }
    }

    static async getAll(dto: GetStudentsQueryDto) {
        // Принудительно приводим параметры пагинации к типу number
        const page = Number(dto.page) || 1;
        const limit = Number(dto.limit) || 5;
        const { search, institute_ids, direction } = dto;

        const skip = (page - 1) * limit;
        const take = limit;

        // Используем встроенный тип Prisma.profileWhereInput вместо внешних файлов моделей
        const where: profileWhereInput = {};

        if (search) {
            where.OR = [
                { student: { student_first_name: { contains: search, mode: 'insensitive' } } },
                { student: { student_last_name: { contains: search, mode: 'insensitive' } } },
                { student: { student_middle_name: { contains: search, mode: 'insensitive' } } },
            ];
        }

        if ((institute_ids && institute_ids.length > 0) || direction) {
            where.student = {};

            const inst_ids = Array.isArray(institute_ids) ? institute_ids : [institute_ids].filter(Boolean);
            if (inst_ids.length > 0) {
                where.student.institute = {
                    institute_id: { in: inst_ids.map(Number) }
                };
            }

            if (direction) {
                where.student.student_direction = { contains: direction, mode: 'default' };
            }
        }

        const [profiles, total] = await prisma.$transaction([
            prisma.profile.findMany({
                where,
                skip,
                take,
                include: {
                    student: {
                        include: {
                            institute: true
                        }
                    }
                },
            }),
            prisma.profile.count({ where })
        ]);

        const data = await Promise.all(
            profiles.map(async (profile) => {
                const rating = await RatingService.calculate(profile.profile_id);
                return {
                    ...profile,
                    rating
                };
            })
        );

        return {
            data: data,
            meta: {
                totalCount: total,
                page,
                limit,
                totalPages: Math.ceil(total / take),
            }
        };
    }

    static async getForExcel() {
        const fiveYearsAgo = new Date();
        fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);

        const list = await prisma.student.findMany({
            include: {
                institute: true,
                student_profile: {
                    include: {
                        submitted_applications: {
                            where: {
                                application_status: { not: application_status.pending },
                                application_created_at: { gte: fiveYearsAgo }
                            },
                            orderBy: {
                                application_created_at: 'desc'
                            }
                        }
                    }
                }
            }
        });

        const students = await Promise.all(
            list.map(async (profile) => {
                const rating = await RatingService.calculate(profile.profile_id);
                return {
                    ...profile,
                    rating
                };
            })
        );

        students.sort((a, b) => {
            const aHasApps = (a.student_profile?.submitted_applications?.length ?? 0) > 0 ? 1 : 0;
            const bHasApps = (b.student_profile?.submitted_applications?.length ?? 0) > 0 ? 1 : 0;

            return bHasApps - aHasApps;
        });

        return students;
    }
}