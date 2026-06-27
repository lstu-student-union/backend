import {InstituteService} from "./Institute.service";
import {RequestHandler} from "express";
import {CreateInstituteDto} from "./dtos/create-institute.dto";
import {StatusCodes} from 'http-status-codes'
import {UpdateInstituteDto} from "./dtos/update-institute.dto";
import {GetInstitutesQueryDTO} from "./dtos/get-institutes-query.dto";

export class InstituteController {

    static create: RequestHandler<{}, any, CreateInstituteDto> = async (
        { body },
        res,
    ) => {
        const created = await InstituteService.create(body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{ institute_id: string }, any, UpdateInstituteDto> = async (
        { params, body },
        res,
    ) => {
        const updated = await InstituteService.update(+params.institute_id, body);
        return res.status(StatusCodes.OK).send(updated);
    }

    static delete: RequestHandler<{ institute_id: string }> = async (
        { params },
        res,
    ) => {
        const deleted = await InstituteService.delete(+params.institute_id);
        return res.status(StatusCodes.OK).send(deleted);
    }

    static getById: RequestHandler<{ institute_id: number}> = async (
        { params },
        res,
    ) => {
        const one = await InstituteService.getOne(+params.institute_id);
        return res.status(StatusCodes.OK).send(one);
    }

    static getAll: RequestHandler<{}, any, any, GetInstitutesQueryDTO> = async (
        { query },
        res
    ) => {
        const all = await InstituteService.getAll(query);
        return res.status(StatusCodes.OK).send(all);
    }
}