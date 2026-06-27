import {Router} from "express";
import {MeController} from "../controllers/me.controller";
import {authGuard} from "../middlewares/Auth.guard";

export const router = Router()



export default router;