import express from "express";
import {InstituteController} from "./Institute.controller";
import {authGuard} from "../auth/middlewares/Auth.guard";
import {adminGuard} from "../auth/middlewares/Admin.guard";
import {validateBody} from "../../shared/middlewares/validate-body.middleware";
import {CreateInstituteDto} from "./dtos/create-institute.dto";
import {UpdateInstituteDto} from "./dtos/update-institute.dto";

const router = express.Router();

router.get("/", InstituteController.getAll);
router.get('/:institute_id', InstituteController.getById);

router.post('/', authGuard, adminGuard, validateBody(CreateInstituteDto), InstituteController.create);

router.patch('/:institute_id', authGuard, adminGuard, validateBody(UpdateInstituteDto), InstituteController.update);
router.delete('/:institute_id', authGuard, adminGuard, InstituteController.delete);

export default router;