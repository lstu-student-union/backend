import {Router} from "express";
import orgRoleRouter from "./org-role.router";
import eventLevelRouter from "./event-level.router";
import {EventController} from "../controllers/event.controller";
import {authGuard} from "../../auth/middlewares/Auth.guard";
import {adminGuard} from "../../auth/middlewares/Admin.guard";
import {validateBody} from "../../../shared/middlewares/validate-body.middleware";
import {CreateEventDto} from "../dtos/create-event.dto";

const router = Router();

router.use('/org-role', orgRoleRouter)

router.use('/level', eventLevelRouter)

router.route('/')
    .get(EventController.getAll)
    .post(validateBody(CreateEventDto), EventController.create);

router.route('/:event_id')
    .get(EventController.getById)
    .patch(authGuard, adminGuard, EventController.update);

router.post('/:event_id/organizer', authGuard, EventController.createOrganizerApplication)
router.post('/:event_id/attendance', authGuard, EventController.createAttendanceApplication)

router.get('/:event_id/approved-roles', EventController.getApprovedRoles)

router.get('/:level_id/attendees', EventController.getAttendees);

router.get('/:level_id/organizers', EventController.getOrganizers);

export default router;