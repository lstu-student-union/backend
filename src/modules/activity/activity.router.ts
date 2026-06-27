import {Router} from "express";
import {authGuard} from "../auth/middlewares/Auth.guard";
import {adminGuard} from "../auth/middlewares/Admin.guard";
import {ActivityController} from "./activity.controller";

const router = Router();

router.delete('/:activity_id', authGuard, adminGuard, ActivityController.delete);

export default router;