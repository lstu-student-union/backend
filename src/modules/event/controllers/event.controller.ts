import {RequestHandler} from "express";
import {EventService} from "../services/event.service";
import {UpdateEventDto} from "../dtos/update-event.dto";
import {StatusCodes} from "http-status-codes";
import {GetEventsQueryDto} from "../dtos/get-events-query.dto";
import {CreateEventDto} from "../dtos/create-event.dto";
import {EventOrganizerApplicationService} from "../../application/services/event-organizer.application.service";
import {AuthenticatedRequest} from "../../auth/middlewares/Auth.guard";
import {HttpError} from "../../../shared/errors/HttpError";
import {application_type} from "../../../generated/prisma/enums";
import {EventAttendanceApplicationService} from "../../application/services/event-attendance.application.service";

export class EventController {
    static create: RequestHandler<{}, any, CreateEventDto> = async (
        { body },
        res
    ) => {
        const created = await EventService.create(body);
        return res.status(StatusCodes.CREATED).send(created);
    }

    static createOrganizerApplication: RequestHandler<{event_id: string}, any, { organizer_role_id: number } > = async (
        { params: { event_id }, body: { organizer_role_id }, user }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован')

        const created = await EventOrganizerApplicationService.create(
            user.profile_id,
            { event_id: +event_id, organizer_role_id: organizer_role_id, type: application_type.event_organization }
        )
        return res.status(StatusCodes.CREATED).send(created);
    }

    static createAttendanceApplication: RequestHandler<{event_id: string} > = async (
        { params: { event_id }, user }: AuthenticatedRequest,
        res
    ) => {
        if (!user) throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь не авторизован')

        const created = await EventAttendanceApplicationService.create(
            user.profile_id,
            { event_id: +event_id, type: application_type.event_attendance }
        )
        return res.status(StatusCodes.CREATED).send(created);
    }

    static update: RequestHandler<{ event_id: string }, any, UpdateEventDto> = async (
        { body, params: { event_id } },
        res
    ) => {
        const updated = await EventService.update(+event_id, body);
        return res.status(StatusCodes.OK).send(updated);
    }

    static getById: RequestHandler<{ event_id: string }> = async (
        { params: { event_id } },
        res
    ) => {
        const event = await EventService.getById(+event_id);
        return res.status(StatusCodes.OK).send(event);
    }

    static getAttendees: RequestHandler<{ event_id: string }> = async (
        { params: { event_id } },
        res
    ) => {
        const attendees = await EventService.getAttendees(+event_id);
        return res.status(StatusCodes.OK).send(attendees);
    }

    static getOrganizers: RequestHandler<{ event_id: string }> = async (
        { params: { event_id } },
        res
    ) => {
        const organizers = await EventService.getOrganizers(+event_id);
        return res.status(StatusCodes.OK).send(organizers);
    }

    static getApprovedRoles: RequestHandler<{ event_id: string }> = async (
        {params: { event_id } },
        res
    ) => {
        const roles = await EventService.getApprovedRoles(+event_id);
        return res.status(StatusCodes.OK).send(roles);
    }

    static getAll: RequestHandler<{}, any, any, GetEventsQueryDto> = async (
        { query },
        res
    ) => {

        const all = await EventService.getAll(query);

        return res.status(StatusCodes.OK).send(all);
    }
}