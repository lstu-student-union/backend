import {prisma} from "../../../prisma";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {UpdateOrganizerRoleAreaDto} from "../dtos/role/update-organizer-role-area.dto";
import {QueryDto} from "../../../shared/dto/query.dto";
import {CreateOrganizerRoleAreaDto} from "../dtos/role/create-organizer-role-area.dto";

export class OrganizerAreaService {
    static async create(dto: CreateOrganizerRoleAreaDto) {
        return prisma.role_area.create({
            data: {role_area_name: dto.name}
        })
    }

    static async update(role_area_id: number, dto: UpdateOrganizerRoleAreaDto) {
        try {
            return prisma.role_area.update({
                where: { role_area_id },
                data: { role_area_name: dto.name },
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Область организации с id=${role_area_id} не найден`);
            }
            throw error;
        }
    }

    static async getAll({ search }: QueryDto) {
        return prisma.role_area.findMany({
            where: { role_area_name: { contains: search, mode: 'insensitive' } },
        })
    }
}