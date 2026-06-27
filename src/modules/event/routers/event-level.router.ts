import {Router} from "express";
import {EventLevelController} from "../controllers/event-level.controller";
import {authGuard} from "../../auth/middlewares/Auth.guard";
import {adminGuard} from "../../auth/middlewares/Admin.guard";

const router = Router();

router.route('/')
    .get(EventLevelController.getAll)
    .post(authGuard, adminGuard, EventLevelController.create);

router.patch('/:level_id', authGuard, adminGuard, EventLevelController.update);

export default router;