import {CreateEventHoldingApplicationDto} from "../dtos/create-application.dto";
import {prisma} from "../../../prisma";
import {activity_type, application_type} from "../../../generated/prisma/enums";
import {TransactionClient} from "../../../generated/prisma/internal/prismaNamespace";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {ApproveEventHoldingApplicationDto} from "../dtos/review-application.dto";

export class EventHoldingApplicationService {
    static create(applicant_id: number, dto: CreateEventHoldingApplicationDto) {
        return prisma.application.create({
            data: {
                applicant: { connect: { profile_id: applicant_id } },
                application_type: application_type.event_holding,
                application_created_at: new Date(),

                event_holding_application: {
                    create: {
                        event_holding_name: dto.name,
                        event_holding_description: dto.description,
                        event_holding_start_date: dto.start_date,
                        event_holding_end_date: dto.end_date,
                        event_holding_location: dto.location,
                        event_level: { connect: { event_level_id: dto.level_id } },
                        requested_role: {
                            create: dto.requested_role_ids.map(id => ({
                                organizer_role: { connect: { organizer_role_id: id } },
                            }))
                        }
                    }
                }
            }
        })
    }

    static async approve(application_id: number, tx: TransactionClient, { approved_role_ids }: ApproveEventHoldingApplicationDto) {
        const ev_holding = await tx.event_holding_application.findUnique({
            where: { application_id },
            include: {
                application: {
                    include: {
                        reviewer: true,
                        applicant: true
                    }
                }
            }
        });

        if (!ev_holding) throw new HttpError(StatusCodes.NOT_FOUND, 'Заявка не найдена') 

        const event = await tx.event.create({
            data: {
                event_name: ev_holding.event_holding_name,
                event_description: ev_holding.event_holding_description,
                event_start_date: ev_holding.event_holding_start_date,
                event_end_date: ev_holding.event_holding_end_date,
                event_location: ev_holding.event_holding_location,
                event_level: { connect: { event_level_id: ev_holding.event_level_id } },
                event_holding_application: { connect: { application_id } },

                approved_roles: {
                    createMany: {
                        data: approved_role_ids.map(id => ({
                            organizer_role_id: id,
                        }))
                    }
                }
            }
        })

        const tariff = await tx.organization_tariff.findFirst({
            where: {
                event_level_id: event.event_level_id,
                role_level_id: 1
            },
            include: {
                activity_tariff: {
                    select: {
                        tariff_points_prev: true,
                        tariff_points_report: true
                    }
                }
            }
        })


        await tx.activity.create({
            data: {
                student_profile: { connect: { profile_id: ev_holding.application.applicant_id } },
                activity_type: activity_type.event_organization,

                event_organization: {
                    create: {
                        approved_roles: {
                            connect: {
                                organizer_role_id_event_id: {
                                    event_id: event.event_id,
                                    organizer_role_id: 1
                                }
                            }
                        }
                    }
                },

                point_accrual: {
                    create: {
                        student_profile: { connect: { profile_id: ev_holding.application.applicant.profile_id } },
                        points_prev_sem: tariff ? tariff.activity_tariff.tariff_points_prev : 0,
                        points_report_sem: tariff ? tariff.activity_tariff.tariff_points_report : 0
                    }
                }
            }
        })
    }
}