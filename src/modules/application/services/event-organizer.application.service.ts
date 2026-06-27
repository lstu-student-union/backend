import {CreateEventOrganizerApplicationDto} from "../dtos/create-application.dto";
import {prisma} from "../../../prisma";
import {activity_type, application_type} from "../../../generated/prisma/enums";
import {TransactionClient} from "../../../generated/prisma/internal/prismaNamespace";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";

export class EventOrganizerApplicationService {
    static create(applicant_id: number, dto: CreateEventOrganizerApplicationDto) {
        const { event_organization_application: details, ...rest} = prisma.application.create({
            data: {
                applicant_id,
                application_type: dto.type || application_type.event_organization,
                application_created_at: new Date(),

                event_organization_application: {
                    create: {
                        approved_roles: { connect: { organizer_role_id_event_id: {
                                    event_id: dto.event_id,
                                    organizer_role_id: dto.organizer_role_id
                        } } },
                    }
                }
            },
            include: { event_organization_application: true }
        })

        return {...rest, details};
    }

    static async approve(application_id: number, tx: TransactionClient) {
        const org_app = await tx.event_organization_application.findUnique({
            where: { application_id },
            include: {
                application: {
                    include: {
                        reviewer: true,
                        applicant: true
                    }
                },
                approved_roles: {
                    include: {
                        organizer_role: true,
                        event: true
                    }
                }
            }
        })

        if (!org_app) throw new HttpError(StatusCodes.BAD_REQUEST, 'Заявка данного типа не найдена');

        const tariff = await tx.organization_tariff.findFirst({
            where: {
                role_level: { role_level_id: org_app.approved_roles.organizer_role.role_level_id },
                event_level: { event_level_id: org_app.approved_roles.event.event_id }
            },
            include: {
                activity_tariff: true
            }
        })

        await tx.activity.create({
            data: {
                student_profile: { connect: { profile_id: org_app.application.applicant_id } },
                activity_type: activity_type.event_organization,

                event_organization: {
                    create: {
                        approved_roles: {
                            connect: {
                                organizer_role_id_event_id: {
                                    event_id: org_app.approved_roles.event_id,
                                    organizer_role_id: org_app.approved_roles.organizer_role_id
                                }
                            }
                        }
                    }
                },
                point_accrual: {
                    create: {
                        student_profile: { connect: { profile_id: org_app.application.applicant_id } },
                        points_prev_sem:  tariff ? tariff.activity_tariff.tariff_points_prev : 0,
                        points_report_sem:  tariff ? tariff.activity_tariff.tariff_points_report : 0,
                    }
                }
            }
        })
    }
}