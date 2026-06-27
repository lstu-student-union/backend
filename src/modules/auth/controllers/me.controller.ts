import {RequestHandler} from "express";
import {AuthenticatedRequest} from "../middlewares/Auth.guard";
import {HttpError} from "../../../shared/errors/HttpError";
import {StatusCodes} from "http-status-codes";
import {MeService} from "../services/me.service";

export class MeController {
}