import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {UpdateEventDto} from "../dtos/update-event.dto";
import {activity_type} from "../../../generated/prisma/enums";
import {GetEventsQueryDto} from "../dtos/get-events-query.dto";
import {eventInclude, eventWhereInput} from "../../../generated/prisma/models/event";
import {CreateEventDto} from "../dtos/create-event.dto";
import {prisma} from "../../../prisma";

export class EventService {
    static async create(dto: CreateEventDto) {
        return prisma.event.create({
            data: {
                event_name: dto.event_name,
                event_description: dto.event_description || undefined,
                event_start_date: dto.event_start_date,
                event_end_date: dto.event_end_date,
                event_location: dto.event_location,
                event_level: { connect: { event_level_id: dto.event_level_id } },

                approved_roles: {
                    createMany: {
                        data: dto.approved_role_ids.map(id => ({
                            organizer_role_id: id
                        }))
                    }
                }
            }
        })
    }

    // event.service.ts
    static async update(event_id: number, dto: UpdateEventDto) {
        try {
            let approvedRolesUpdate = undefined;

            if (dto.approved_role_ids && dto.approved_role_ids.length > 0) {
                const existingRoles = await prisma.approved_roles.findMany({
                    where: { event_id },
                    select: { organizer_role_id: true }
                });
                const existingIds = existingRoles.map(r => r.organizer_role_id);

                const newRoleIds = dto.approved_role_ids.filter(id => !existingIds.includes(id));

                if (newRoleIds.length > 0) {
                    approvedRolesUpdate = {
                        createMany: {
                            data: newRoleIds.map(id => ({
                                organizer_role_id: id
                            }))
                        }
                    };
                }
            }

            return prisma.event.update({
                where: { event_id },
                data: {
                    event_name: dto.name || undefined,
                    event_description: dto.description || undefined,
                    event_start_date: dto.start_date || undefined,
                    event_end_date: dto.end_date || undefined,
                    event_location: dto.location || undefined,
                    event_level: dto.level_id ? { connect: { event_level_id: dto.level_id } } : undefined,
                    approved_roles: approvedRolesUpdate,
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Мероприятие с id=${event_id} не найдено`);
            }
            throw error;
        }
    }

    static async getById(event_id: number) {
        try {
            return  prisma.event.findUniqueOrThrow({
                where: { event_id },
                include: {
                    event_level: true
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Мероприятие с id=${event_id} не найден`);
            }
            throw error;
        }
    }

    static async getAttendees(event_id: number) {
        try {
            return prisma.activity.findMany({
                where: {
                    activity_type: activity_type.event_attendance,
                    event_attendance: { event: { event_id } }
                },
                include: {
                    student_profile: { include: { student: true } },
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Мероприятие с id=${event_id} не найден`);
            }
            throw error;
        }
    }

    static async getOrganizers(event_id: number) {
        try {
            return prisma.activity.findMany({
                where: {
                    activity_type: activity_type.event_organization,
                    event_organization: { approved_roles: {
                        event_id: event_id
                        } }
                },
                include: {
                    student_profile: { include: { student: true } },
                    event_organization: {
                        include: {
                            approved_roles: {
                                include: {
                                    organizer_role: {
                                        include: {

                                            role_level: true,
                                            role_area: true
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Мероприятие с id=${event_id} не найден`);
            }
            throw error;
        }
    }

    static async getApprovedRoles(event_id: number) {
        const roles = await prisma.approved_roles.findMany({
            where: {
                event: { event_id },
            },
            select: {
                organizer_role: true
            }
        })

        return roles.map(role => role.organizer_role);
    }

    static async getAll(dto: GetEventsQueryDto) {
        const { page = 1, limit = 1, search, level_ids, start_date, end_date } = dto;

        const skip = (+page - 1) * +limit;
        const take = +limit;

        const where: eventWhereInput = {};

        if (search) {
            where.event_name = { contains: search, mode: 'insensitive' };
        }

        if (level_ids) {
            where.event_level = { event_level_id: { in: [...level_ids].map(Number) } }
        }

        if (start_date) {
            where.event_start_date = { gte: new Date(start_date) };
        }

        if (end_date) {
            where.event_end_date = { lte: new Date(end_date) };
        }

        const includeRelations: eventInclude = {
            event_level: true
        };

        const [data, total] = await prisma.$transaction([
            prisma.event.findMany({
                where,
                skip,
                take,
                include: {
                    event_level: true,
                    event_attendance_application: {
                        include: {
                            application: {
                                include: {
                                    applicant: true
                                }
                            }
                        }
                    },
                    approved_roles: {
                        include: {
                            organizer_role: true,
                            event_organization_application: {
                                include: {
                                    application: {
                                        include: {
                                            applicant: true
                                        }
                                    }
                                }
                            }
                        }
                    }
                },
                orderBy: [
                    { event_start_date: 'desc' },
                    { event_end_date: 'desc' }
                ]
            }),
            prisma.event.count({ where })
        ])

        return {
            data,
            meta: {
                totalCount: total,
                page,
                limit,
                totalPages: Math.ceil(total / take),
            }
        }
    }
}