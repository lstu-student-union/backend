import {CreateProfBureauDto} from "../dtos/create-prof-bureau.dto";
import {prisma} from "../../../prisma";
import {QueryDto} from "../../../shared/dto/query.dto";
import {profbureauWhereInput} from "../../../generated/prisma/models/profbureau";

export class ProfBureauService {
    static async create(dto: CreateProfBureauDto) {
        return prisma.profbureau.create({
            data: {
                profbureau_name: dto.name,
                institute: { connect: { institute_id: dto.institute_id } }
            }
        })
    }

    static async update(profbureau_id: number, dto: { profbureau_name?: string }) {
        return prisma.profbureau.update({
            where: { profbureau_id },
            data: { profbureau_name: dto.profbureau_name || undefined },
            include: { institute: true }
        })
    }

    static async getAll(dto: QueryDto) {
        const page = Number(dto.page) || 1;
        const limit = Number(dto.limit) || 5;
        const { search } = dto;

        const skip = (page - 1) * limit;
        const take = limit;

        const where: profbureauWhereInput = {};

        if (search) {
            where.profbureau_name = { contains: search, mode: 'insensitive' };
        }

        const [data, total] = await prisma.$transaction([
            prisma.profbureau.findMany({
                skip,
                take,
                where,
                include: { institute: true }
            }),
            prisma.profbureau.count({ where })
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