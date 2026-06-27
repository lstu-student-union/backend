import {RequestHandler} from "express";
import {CreateOsnDto} from "../dtos/create-osn.dto";
import {OsnService} from "../services/osn.service";
import {StatusCodes} from "http-status-codes";
import {QueryDto} from "../../../shared/dto/query.dto";

export class OsnController {
    static create: RequestHandler<{}, any, CreateOsnDto> = async (
        req,
        res
    ) => {
        const created =
            await OsnService.create(req.body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{ osn_id: string }, any, { osn_name: string }> = async (
        { params: { osn_id }, body: { osn_name } },
        res
    ) => {
        const updated =
            await OsnService.update(+osn_id, { osn_name });
        return res.status(StatusCodes.OK).send(updated);
    }

    static getAll: RequestHandler<{}, any, any, QueryDto> = async (
        req,
        res
    ) => {
        const all =
            await OsnService.getAll(req.query);
        return res.status(StatusCodes.OK).send(all);
    }
}