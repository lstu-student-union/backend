import {prisma} from "../../../prisma";
import {application_status, application_type, student_role} from "../../../generated/prisma/enums";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {EventHoldingApplicationService} from "./event-holding.application.service";
import {GetApplicationQueryDto} from "../dtos/get-application-query.dto";
import {applicationWhereInput} from "../../../generated/prisma/models/application";
import {ApproveApplicationDto, ApproveEventHoldingApplicationDto} from "../dtos/review-application.dto";
import {CreateEventHoldingApplicationDto} from "../dtos/create-application.dto";
import {EventOrganizerApplicationService} from "./event-organizer.application.service";
import {EventAttendanceApplicationService} from "./event-attendance.application.service";

export class ApplicationService {
    static delete(application_id: number) {
        return prisma.application.delete({
            where: { application_id }
        })
    }

    static approve(application_id: number, reviewer_id: number, dto: ApproveApplicationDto) {
        return prisma.$transaction(async tx => {
            const application = await tx.application.findUnique({
                where: { application_id }
            })

            if (!application || application.application_status !== application_status.pending) {
                throw new HttpError(StatusCodes.NOT_FOUND, 'Заявка не найдена или уже рассмотрена')
            }

            await tx.application.update({
                where: { application_id },
                data: {
                    reviewer: { connect: { profile_id: reviewer_id } },
                    application_updated_at: new Date(),
                    application_status: application_status.approved,
                    application_comment: dto.comment || undefined,
                }
            })

            switch (application.application_type) {
                case application_type.event_holding:
                    await EventHoldingApplicationService.approve(application_id, tx, dto as ApproveEventHoldingApplicationDto );
                    break;
                case application_type.event_organization:
                    await EventOrganizerApplicationService.approve(application_id, tx );
                    break;
                case application_type.event_attendance:
                    await EventAttendanceApplicationService.approve(application_id, tx);
            }

            return tx.application.findUnique({
                where: { application_id },
                include: {
                    reviewer: { include: { student: true } },
                    applicant: { include: { student: true } }
                },
                omit: {
                    reviewer_id: true,
                    applicant_id: true,
                }
            })
        })
    }

    static reject(application_id: number, reviewer_id: number, comment?: string) {
        return prisma.application.update({
            where: { application_id },
            data: {
                application_status: application_status.rejected,
                reviewer: { connect: { profile_id: reviewer_id } },
                application_updated_at: new Date(),
                comment: comment || undefined,
            }
        })
    }

    static async getAll(dto: GetApplicationQueryDto, user?: { user_id: number, user_role?: student_role }) {
        const { page = 1, limit = 25, statuses, types } = dto;

        const skip = (+page - 1) * +limit;
        const take = +limit;

        const where: applicationWhereInput = {};

        if (statuses) where.application_status = { in: Array.isArray(statuses) ? statuses : [statuses] , }

        if (types) where.application_type = { in: Array.isArray(types) ? types : [types] };

        

        const [data, total] = await prisma.$transaction([
            prisma.application.findMany({
                where,
                skip,
                take,
                orderBy: [
                    { application_status: 'asc' },
                    { application_created_at: 'desc' },
                ],
                include: {
                    applicant: {
                        include: {
                            student: true,
                        }
                    },

                    event_holding_application: {
                        include: {
                            requested_role: {
                                include: {
                                    organizer_role: true
                                }
                            }
                        }
                    },
                    event_organization_application: {
                        include: {
                            approved_roles: {
                                include: {
                                    event: true,
                                    organizer_role: true
                                }
                            }
                        }
                    },
                    event_attendance_application: {
                        include: {
                            event: true,
                        }
                    },
                    position_application: {
                        include: {
                            position: true,
                        }
                    },
                }
            }),
            prisma.application.count({ where })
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