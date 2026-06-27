import {RequestHandler} from "express";
import {CreateOrganizerRoleDto} from "../dtos/role/create-organizer-role.dto";
import {StatusCodes} from "http-status-codes";
import {OrganizerRoleService} from "../services/organizer-role.service";
import {OrganizerLevelService} from "../services/organizer-level.service";
import {CreateOrganizerRoleLevelDto} from "../dtos/role/create-organizer-role-level.dto";
import {CreateOrganizerRoleAreaDto} from "../dtos/role/create-organizer-role-area.dto";
import {OrganizerAreaService} from "../services/organizer-area.service";
import {UpdateOrganizerRoleDto} from "../dtos/role/update-organizer-role.dto";
import {UpdateOrganizerRoleLevelDto} from "../dtos/role/update-organizer-role-level.dto";
import {UpdateOrganizerRoleAreaDto} from "../dtos/role/update-organizer-role-area.dto";
import {QueryDto} from "../../../shared/dto/query.dto";

export class OrganizerRoleController {
    static create: RequestHandler<{}, any, CreateOrganizerRoleDto> = async (
        { body },
        res
    ) => {
        const created = await OrganizerRoleService.create(body);
        return res.status(StatusCodes.OK).send(created)
    }

    static createLevel: RequestHandler<{}, any, CreateOrganizerRoleLevelDto> = async (
        { body },
        res
    ) => {
        const created = await OrganizerLevelService.create(body);
        return res.status(StatusCodes.OK).send(created)
    }

    static createArea: RequestHandler<{}, any, CreateOrganizerRoleAreaDto> = async (
        { body },
        res
    ) => {
        const created = await OrganizerAreaService.create(body);
        return res.status(StatusCodes.OK).send(created)
    }

    static update: RequestHandler<{ role_id: string }, any, UpdateOrganizerRoleDto> = async (
        { params: { role_id }, body },
        res
    ) => {
        const updated = await OrganizerRoleService.update(+role_id, body);
        return res.status(StatusCodes.OK).send(updated)
    }

    static updateLevel: RequestHandler<{ level_id: string }, any, UpdateOrganizerRoleLevelDto> = async (
        { params: { level_id }, body },
        res
    ) => {
        const updated = await OrganizerLevelService.update(+level_id, body);
        return res.status(StatusCodes.OK).send(updated)
    }

    static updateArea: RequestHandler<{ area_id: string }, any, UpdateOrganizerRoleAreaDto> = async (
        { params: { area_id }, body },
        res
    ) => {
        const updated = await OrganizerAreaService.update(+area_id, body);
        return res.status(StatusCodes.OK).send(updated)
    }

    static getAll: RequestHandler<{}, any, any, QueryDto> = async (
        { query },
        res
    ) => {
        const all = await OrganizerRoleService.getAll(query);
        return res.status(StatusCodes.OK).send(all)
    }

    static getAllLevels: RequestHandler<{}, any, any, QueryDto> = async (
        { query },
        res
    ) => {
        const all = await OrganizerLevelService.getAll(query);
        return res.status(StatusCodes.OK).send(all)
    }

    static getAllAreas: RequestHandler<{}, any, any, QueryDto> = async (
        { query },
        res
    ) => {
        const all = await OrganizerAreaService.getAll(query);
        return res.status(StatusCodes.OK).send(all)
    }
}