import {Router} from "express";
import {OrganizerRoleController} from "../controllers/organizer-role.controller";
import {authGuard} from "../../auth/middlewares/Auth.guard";
import {adminGuard} from "../../auth/middlewares/Admin.guard";

const router = Router();

router.route('/')
    .get(OrganizerRoleController.getAll)
    .post(authGuard, adminGuard, OrganizerRoleController.create);

router.patch('/:role_id', authGuard, adminGuard, OrganizerRoleController.update);

router.route('/level')
    .get(OrganizerRoleController.getAllLevels)
    .post(authGuard, adminGuard, OrganizerRoleController.create);

router.patch('/level/:level_id', authGuard, adminGuard, OrganizerRoleController.update);

router.route('/area')
    .get(OrganizerRoleController.getAllAreas)
    .post(authGuard, adminGuard, OrganizerRoleController.create);

router.patch('/area/:area_id', authGuard, adminGuard, OrganizerRoleController.update);


export default router;