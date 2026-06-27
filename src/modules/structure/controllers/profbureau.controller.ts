import {RequestHandler} from "express";
import {CreateProfBureauDto} from "../dtos/create-prof-bureau.dto";
import {ProfBureauService} from "../services/profbureau.service";
import {StatusCodes} from "http-status-codes";
import {QueryDto} from "../../../shared/dto/query.dto";

export class ProfbureauController {
    static create: RequestHandler<{}, any, CreateProfBureauDto> = async (
        { body },
        res
    ) => {
        const created =
            await ProfBureauService.create(body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{ profbureau_id: string }, any, { profbureau_name: string }> = async (
        { params: { profbureau_id }, body: { profbureau_name } },
        res
    ) => {
        const updated =
            await ProfBureauService.update(+profbureau_id, { profbureau_name });
        return res.status(StatusCodes.OK).send(updated);
    }

    static getAll: RequestHandler<{}, any, any, QueryDto> = async (
        req,
        res
    ) => {
        const all = await ProfBureauService.getAll(req.query);
        return res.status(StatusCodes.OK).send(all);
    }
}