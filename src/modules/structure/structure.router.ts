import {Router} from "express";
import {ProfbureauController} from "./controllers/profbureau.controller";
import {authGuard} from "../auth/middlewares/Auth.guard";
import {adminGuard} from "../auth/middlewares/Admin.guard";
import {OsnController} from "./controllers/osn.controller";

const router = Router();

router.get('/prof-bureau', ProfbureauController.getAll);
router.post('/prof-bureau', authGuard, adminGuard, ProfbureauController.create);
router.patch('/prof-bureau/:profbureau_id', authGuard, adminGuard, ProfbureauController.update);


router.route('/osn')
    .get(OsnController.getAll)
    .post(authGuard, adminGuard, ProfbureauController.create);
router.patch('/osn/:osn_id', authGuard, adminGuard, ProfbureauController.update);

export default router;