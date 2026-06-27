import {RequestHandler} from "express";
import {EventLevelService} from "../services/event-level.service";
import {CreateEventLevelDto} from "../dtos/level/create-event-level.dto";
import {StatusCodes} from "http-status-codes";
import {UpdateEventLevelDto} from "../dtos/level/update-event-level.dto";
import {QueryDto} from "../../../shared/dto/query.dto";

export class EventLevelController {
    static create: RequestHandler<{},any, CreateEventLevelDto> = async (
        { body },
        res
    ) => {
        const created = await EventLevelService.create(body)
        return res.status(StatusCodes.CREATED).send(created)
    }

    static update: RequestHandler<{ level_id: string }, any, UpdateEventLevelDto> = async (
        { params: { level_id }, body },
        res
    ) => {
        const updated = await EventLevelService.update(+level_id, body);
        return res.status(StatusCodes.OK).send(updated)
    }

    static getAll: RequestHandler<{}, any, any, QueryDto> = async (
        { query },
        res
    ) => {
        const all = await EventLevelService.getAll(query);
        return res.status(StatusCodes.OK).send(all)
    }
}