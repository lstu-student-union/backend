import {Router} from "express";
import {TariffController} from "./tariff.controller";
import {authGuard} from "../auth/middlewares/Auth.guard";
import {adminGuard} from "../auth/middlewares/Admin.guard";

const router = Router();

router.route('/')
    .get(TariffController.getAll)
    .post(authGuard, adminGuard, TariffController.create);

router.route('/:id')
    .patch(authGuard, adminGuard, TariffController.update)
    .delete(authGuard, adminGuard, TariffController.delete);

export default router;