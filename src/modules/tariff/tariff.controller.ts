import {RequestHandler} from "express";
import {TariffService} from "./tariff.service";
import {CreateTariffDto} from "./dtos/create-tariff.dto";
import {StatusCodes} from "http-status-codes";
import {UpdateTariffDto} from "./dtos/update-tariff.dto";
import {QueryDto} from "../../shared/dto/query.dto";

export class TariffController {
    static create: RequestHandler<{}, any, CreateTariffDto> = async (
        { body },
        res
    ) => {
        const created = await TariffService.create(body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{ tariff_id: string }, any, UpdateTariffDto> = async (
        { params: { tariff_id }, body },
        res
    ) => {
        const updated = await TariffService.update(+tariff_id, body);
        return res.status(StatusCodes.OK).send(updated);
    }

    static delete: RequestHandler<{ tariff_id: string }> = async (
        { params: { tariff_id } },
        res
    ) => {
        await TariffService.delete(+tariff_id);
        return res.status(StatusCodes.OK).end();
    }

    static getAll: RequestHandler<{}, any, any, QueryDto> = async (
        { query },
        res
    ) => {
        const all = await TariffService.getAll(query);
        return res.status(StatusCodes.OK).send(all);
    }
}