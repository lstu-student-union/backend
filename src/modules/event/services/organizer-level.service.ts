import {CreateOrganizerRoleLevelDto} from "../dtos/role/create-organizer-role-level.dto";
import {prisma} from "../../../prisma";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {QueryDto} from "../../../shared/dto/query.dto";
import {UpdateOrganizerRoleLevelDto} from "../dtos/role/update-organizer-role-level.dto";

export class OrganizerLevelService {
    static async create(dto: CreateOrganizerRoleLevelDto) {
        return prisma.role_level.create({
            data: {
                role_level_name: dto.name,
                role_weight: dto.weight,
            }
        })
    }

    static async update(role_level_id: number, dto: UpdateOrganizerRoleLevelDto) {
        try {
            return prisma.role_level.update({
                where: { role_level_id },
                data: {
                    role_level_name: dto.name || undefined,
                    role_weight: dto.weight || undefined,
                }
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Уровень организатора с id=${role_level_id} не найден`);
            }
            throw error;
        }
    }

    static async getAll({ search }: QueryDto) {
        return prisma.role_level.findMany({
            where: { role_level_name: { contains: search, mode: 'insensitive' } },
        })
    }
}