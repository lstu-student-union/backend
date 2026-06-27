import {prisma} from "../../../prisma";
import {CreateProfBureauDto} from "../dtos/create-prof-bureau.dto";

export class StructureService {
    static async createProfBureau(dto: CreateProfBureauDto) {
        return prisma.profbureau.create({
            data: {
                profbureau_name: dto.name,
                institute: { connect: { institute_id: dto.institute_id } }
            }
        })
    }


}