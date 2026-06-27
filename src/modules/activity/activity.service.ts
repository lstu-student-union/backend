import {prisma} from "../../prisma";

export class ActivityService {
    static async delete(activity_id: number) {
        return prisma.activity.delete({
            where: { activity_id },
        })
    }
}