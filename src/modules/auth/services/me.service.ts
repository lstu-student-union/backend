import {prisma} from "../../../prisma";
import {application_status, student_role} from "../../../generated/prisma/enums";
import {applicationWhereInput} from "../../../generated/prisma/models/application";

export class MeService {
    static async application(user_id: number) {
        const user = await prisma.profile.findUnique({
            where: { profile_id: user_id },
            select: { profile_id: true, profile_role: true }
        })

        const where: applicationWhereInput = { application_status: application_status.pending }

        if (user?.profile_role === student_role.admin) {

        }
    }
}