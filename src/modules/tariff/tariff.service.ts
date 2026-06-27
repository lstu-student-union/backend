import {prisma} from "../../prisma";
import {QueryDto} from "../../shared/dto/query.dto";
import {activity_tariffWhereInput} from "../../generated/prisma/models/activity_tariff";
import {UpdateTariffDto} from "./dtos/update-tariff.dto";
import {
    CreateEventAttendanceTariffDto,
    CreateOrganizerTariffDto,
    CreatePositionHoldingTariffDto,
    CreateTariffDto
} from "./dtos/create-tariff.dto";
import {activity_type} from "../../generated/prisma/enums";

export class TariffService {
    static async create(dto: CreateTariffDto) {
        return prisma.$transaction(async tx => {
            const tariff = await tx.activity_tariff.create({
                data: {
                    tariff_type: dto.activity_type,
                    tariff_points_prev: dto.prev_points,
                    tariff_points_report: dto.report_points,
                }
            })

            switch (dto.activity_type) {
                case activity_type.event_organization: {
                    const {role_level_id, event_level_id} = dto as CreateOrganizerTariffDto;
                    return {
                        ...tariff,
                        details: await tx.organization_tariff.create({
                            data: {
                                role_level: { connect: { role_level_id: +role_level_id } },
                                event_level: { connect: { event_level_id: +event_level_id } },
                                activity_tariff: { connect: { tariff_id: tariff.tariff_id } }
                            }
                        })
                    }
                }
                case activity_type.event_attendance: {
                    const {event_level_id} = dto as CreateEventAttendanceTariffDto;
                    return {
                        ...tariff,
                        details: await tx.attendance_tariff.create({
                            data: {
                                event_level: { connect: { event_level_id } },
                                activity_tariff: { connect: { tariff_id: tariff.tariff_id } }
                            }
                        })
                    }
                }
                case activity_type.position_holding:
                    const { position_id } = dto as CreatePositionHoldingTariffDto;
                    return {
                        ...tariff,
                        details: await tx.position_holding_tariff.create({
                            data: {
                                position: { connect: { position_id } },
                                activity_tariff: { connect: { tariff_id: tariff.tariff_id } }
                            }
                        })
                    }
            }
        })
    }

    static async delete(tariff_id: number) {
        return prisma.activity_tariff.delete({
            where: { tariff_id }
        })
    }

    static async getAll(dto: QueryDto) {
        const { page = 1, limit = 25 } = dto;

        const skip = (page - 1) * limit;
        const take = limit;

        const where: activity_tariffWhereInput = {};

        const [rows, total] = await prisma.$transaction([
            prisma.activity_tariff.findMany({
                where,
                skip,
                take,
                include: {
                    attendance_tariff: true,
                    organization_tariff: true,
                    position_holding_tariff: true,
                }
            }),
            prisma.activity_tariff.count({ where }),
        ])

        return {
            data: rows.map(row => {
                const {
                    attendance_tariff: attendance_tariff,
                    organization_tariff,
                    position_holding_tariff,
                    ...rest
                } = row;

                const details =
                    attendance_tariff ||
                    organization_tariff ||
                    position_holding_tariff || null

                return { ...rest,  details }
            }),
            meta: {
                totalCount: total,
                page,
                limit,
                totalPages: Math.ceil(total / take),
            }
        }
    }

    static async update(tariff_id: number, dto: UpdateTariffDto) {
        return prisma.activity_tariff.update({
            where: { tariff_id },
            data: {
                tariff_points_prev: dto.prev_points || undefined,
                tariff_points_report: dto.report_points || undefined,
            }
        })
    }
}