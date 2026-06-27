import express from "express";
import {AuthController} from "../controllers/Auth.controller";
import {validateBody} from "../../../shared/middlewares/validate-body.middleware";
import {CreateStudentDto} from "../../student/dtos/create-student.dto";
import {LoginDto} from "../dtos/login.dto";
import meRouter from "./Me.router";

const router = express.Router();


router.post('/register', validateBody(CreateStudentDto),  AuthController.register);
router.post('/login', validateBody(LoginDto), AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/refresh', AuthController.refresh);

router.use('/me', meRouter)

export default router;