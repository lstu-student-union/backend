import {RequestHandler} from "express";
import {AuthenticatedRequest} from "../auth/middlewares/Auth.guard";
import {ActivityService} from "./activity.service";

export class ActivityController {
    static delete: RequestHandler<{ activity_id: string }> = async (
        { params: { activity_id } },
        res
    ) => {
        await ActivityService.delete(+activity_id)
        res.status(204).end();
    }
}