import {RequestHandler} from "express";
import {CreateEventAttendanceApplicationDto, CreateEventHoldingApplicationDto} from "./dtos/create-application.dto";
import {AuthenticatedRequest} from "../auth/middlewares/Auth.guard";
import {HttpError} from "../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {EventHoldingApplicationService} from "./services/event-holding.application.service";
import {ApplicationService} from "./services/application.service";
import {ApproveApplicationDto, RejectApplicationDto} from "./dtos/review-application.dto";
import {GetApplicationQueryDto} from "./dtos/get-application-query.dto";
import {EventOrganizerApplicationService} from "./services/event-organizer.application.service";
import {application_type} from "../../generated/prisma/enums";
import {EventAttendanceApplicationService} from "./services/event-attendance.application.service";

export class ApplicationController {
    static createEventHolding: RequestHandler<{}, any, CreateEventHoldingApplicationDto> = async (
        { body: dto, user }: AuthenticatedRequest,
        res,
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован');

        const created =
            await EventHoldingApplicationService.create(user.profile_id, dto)
        return res.status(StatusCodes.CREATED).send(created)
    }

    static createEventOrganizer: RequestHandler<{}, any, CreateEventHoldingApplicationDto> = async (
        { body: dto, user }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован');

        const created =
            await EventOrganizerApplicationService.create(user.profile_id, dto);
        return res.status(StatusCodes.CREATED).send(created)
    }

    static createEventAttendance: RequestHandler<{}, any, CreateEventAttendanceApplicationDto> = async (
        { body: dto, user }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован');

        const created =
            await EventAttendanceApplicationService.create(user.profile_id, dto);
        return res.status(StatusCodes.CREATED).send(created)
    }

    static create: Record<application_type, RequestHandler> = {
        event_holding: ApplicationController.createEventHolding,
        event_organization: ApplicationController.createEventOrganizer,
        event_attendance: ApplicationController.createEventAttendance,
        position_holding: () => {},
    }

    static approve: RequestHandler<{ application_id: string }, any, ApproveApplicationDto> = async (
        { params: { application_id }, user, body: dto }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован');

        const approved =
            await ApplicationService.approve(+application_id, user.profile_id, dto)
        res.status(StatusCodes.OK).send(approved)
    }

    static reject: RequestHandler<{ application_id: string }, any, RejectApplicationDto> = async (
        { params: { application_id }, user, body: { comment } }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован');

        const rejected =
            await ApplicationService.reject(+application_id, user.profile_id, comment)
        return res.status(StatusCodes.OK).send(rejected)
    }

    static delete: RequestHandler<{ application_id: string }> = async (
        { params: { application_id} },
        res
    ) => {
        await ApplicationService.delete(+application_id);
        res.status(StatusCodes.OK).end()
    }

    static getAll: RequestHandler<{}, any, any, GetApplicationQueryDto> = async (
        { query },
        res
    ) => {
        const all = await ApplicationService.getAll(query);
        return res.status(StatusCodes.OK).send(all)
    }
}