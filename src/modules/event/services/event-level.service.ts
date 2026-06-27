import {prisma} from "../../../prisma";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {CreateEventLevelDto} from "../dtos/level/create-event-level.dto";
import {QueryDto} from "../../../shared/dto/query.dto";
import {UpdateEventLevelDto} from "../dtos/level/update-event-level.dto";

export class EventLevelService {
    static async create(dto: CreateEventLevelDto) {
        return prisma.event_level.create({
            data: {
                event_level_name: dto.name,
                is_estimated: dto.is_estimated,
            }
        })
    }

    static async update(event_level_id: number, dto: UpdateEventLevelDto) {
        try {
            return prisma.event_level.update({
                where: { event_level_id },
                data: {
                    event_level_name: dto.name || undefined,
                    is_estimated: dto.is_estimated || undefined,
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Уровень мероприятия с id=${event_level_id} не найден`);
            }
            throw error;
        }
    }

    static async getAll({ search }: QueryDto) {
        return prisma.event_level.findMany({
            where: { event_level_name: { contains: search, mode: 'insensitive' } },
        })
    }
}