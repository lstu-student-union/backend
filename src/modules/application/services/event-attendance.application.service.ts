import {CreateEventAttendanceApplicationDto} from "../dtos/create-application.dto";
import {prisma} from "../../../prisma";
import {activity_type, application_type} from "../../../generated/prisma/enums";
import {TransactionClient} from "../../../generated/prisma/internal/prismaNamespace";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";

export class EventAttendanceApplicationService {
    static async create(applicant_id: number, dto: CreateEventAttendanceApplicationDto) {
        await prisma.event_attendance_application.findFirst({
            where: { application: { applicant_id } }
        })

        const { event_attendance_application: details, ...rest } = await prisma.application.create({
            data: {
                applicant_id,
                application_type: dto.type || application_type.event_attendance,
                application_created_at: new Date(),

                event_attendance_application: {
                    create: {
                        event: { connect: { event_id: dto.event_id } },
                    }
                }
            },
            include: { event_attendance_application: true }
        })

        return { ...rest, details };
    }

    static async approve(application_id: number, tx: TransactionClient) {
        const ev_attendance = await tx.event_attendance_application.findFirst({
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

        if (!ev_attendance) throw new HttpError(StatusCodes.BAD_REQUEST, 'Заявка данного вида не найдена');

        await tx.activity.create({
            data: {
                student_profile: { connect: { profile_id: ev_attendance.application.applicant_id } },
                activity_type: activity_type.event_attendance,

                event_attendance: {
                    create: {
                        event: { connect: { event_id: ev_attendance.event_id } },
                    }
                }
            }
        })
    }
}