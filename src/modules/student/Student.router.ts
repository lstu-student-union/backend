import { Router } from "express";
import { authGuard } from "../auth/middlewares/Auth.guard";
import { adminGuard } from "../auth/middlewares/Admin.guard";
import { StudentController } from "./Student.controller";
import { validateBody } from "../../shared/middlewares/validate-body.middleware";
import { CreateStudentDto } from "./dtos/create-student.dto";
import { UpdateStudentDto } from "./dtos/update-student.dto";
import { validateQuery } from "../../shared/middlewares/validate-query.middleware";
import { GetStudentsQueryDto } from "./dtos/get-students-query.dto";

const router = Router()

router.route('/')
    .get(
        validateQuery(GetStudentsQueryDto),
        StudentController.getAll
    )
    .post(
        validateBody(CreateStudentDto),
        authGuard, adminGuard,
        StudentController.create
    );

router.get(
    '/export/excel',
    authGuard, adminGuard,
    StudentController.exportExcel
);

router.get(
    '/:student_id/export/excel',
    authGuard, adminGuard,
    StudentController.exportPersonalExcel
);

router.route('/:student_id')
    .patch(
        validateBody(UpdateStudentDto),
        authGuard, adminGuard,
        StudentController.update
    );

router.patch('/:student_id/toggle-admin', authGuard, adminGuard, StudentController.toggleAdmin);

export default router;