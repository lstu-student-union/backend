import {prisma} from "../../../prisma";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {CreateOrganizerRoleDto} from "../dtos/role/create-organizer-role.dto";
import {UpdateOrganizerRoleDto} from "../dtos/role/update-organizer-role.dto";
import {QueryDto} from "../../../shared/dto/query.dto";

export class OrganizerRoleService {
    static async create(dto: CreateOrganizerRoleDto) {
        return prisma.organizer_role.create({
            data: {
                role_area: { connect: { role_area_id: dto.area_id } },
                role_level: { connect: { role_level_id: dto.level_id } },
                organizer_role_name: dto.name
            }
        })
    }

    static async update(role_id: number, dto: UpdateOrganizerRoleDto) {
        try {
            return prisma.organizer_role.update({
                where: { organizer_role_id: role_id },
                data: {
                    role_area: { connect: { role_area_id: dto.area_id || undefined } },
                    role_level: { connect: { role_level_id: dto.level_id || undefined } },
                    organizer_role_name: dto.name || undefined,
                },
            })
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new HttpError(StatusCodes.NOT_FOUND, `Роль организатора с id=${role_id} не найден`);
            }
            throw error;
        }
    }

    static async getAll({ search }: QueryDto) {
        return prisma.organizer_role.findMany({

        })
    }
}