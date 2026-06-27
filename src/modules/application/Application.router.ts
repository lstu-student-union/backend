import {Router} from "express";
import {authGuard} from "../auth/middlewares/Auth.guard";
import {ApplicationController} from "./Application.controller";
import {adminGuard} from "../auth/middlewares/Admin.guard";
import {validateBody} from "../../shared/middlewares/validate-body.middleware";
import {
    CreateEventAttendanceApplicationDto,
    CreateEventHoldingApplicationDto,
    CreateEventOrganizerApplicationDto
} from "./dtos/create-application.dto";
import {ApproveApplicationDto, RejectApplicationDto} from "./dtos/review-application.dto";

const router = Router();

router.get('/', ApplicationController.getAll);
router.post(
    '/event-holding',
    validateBody(CreateEventHoldingApplicationDto), authGuard,
    ApplicationController.create.event_holding
);

router.post(
    '/event-organizer',
    validateBody(CreateEventOrganizerApplicationDto), authGuard,
    ApplicationController.create.event_organization
)

router.post(
    '/event-attendance',
    validateBody(CreateEventAttendanceApplicationDto), authGuard,
    ApplicationController.create.event_attendance
)

router.patch(
    '/:application_id/approve',
    validateBody(ApproveApplicationDto),
    authGuard, adminGuard,
    ApplicationController.approve
);
router.patch(
    '/:application_id/reject',
    validateBody(RejectApplicationDto),
    authGuard, adminGuard,
    ApplicationController.reject
);

router.delete(
    '/:application_id',
    authGuard, adminGuard,
    ApplicationController.delete
)

export default router;