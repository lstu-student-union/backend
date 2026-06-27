import {CreateOsnDto} from "../dtos/create-osn.dto";
import {prisma} from "../../../prisma";
import {QueryDto} from "../../../shared/dto/query.dto";
import {osnWhereInput} from "../../../generated/prisma/models/osn";

export class OsnService {
    static async create(dto: CreateOsnDto) {
        return prisma.osn.create({
            data: {
                osn_name: dto.osn_name,
                osn_type: dto.osn_type
            }
        })
    }

    static async update(osn_id: number, dto: { osn_name?: string }) {
        return prisma.osn.update({
            where: { osn_id },
            data: { osn_name: dto.osn_name },
        })
    }

    static async getAll(dto: QueryDto) {
        const page = Number(dto.page) || 1;
        const limit = Number(dto.limit) || 5;
        const { search } = dto;

        const skip = (page - 1) * limit;
        const take = limit;

        const where: osnWhereInput = {}

        if (search) {
            where.osn_name = { contains: search, mode: 'insensitive' };
        }

        const [data, total] = await Promise.all([
            prisma.osn.findMany({
                skip,
                take,
                where,
            }),
            prisma.osn.count({ where })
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