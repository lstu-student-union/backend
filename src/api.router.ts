import {Router} from "express";
import activityRouter from "./modules/activity/activity.router";
import applicationRouter from "./modules/application/Application.router";
import authRouter from "./modules/auth/routers/Auth.router";
import eventRouter from "./modules/event/routers/event.router";
import instituteRouter from "./modules/institute/Institute.router";
import structureRouter from "./modules/structure/structure.router";
import studentRouter from "./modules/student/Student.router";
import tariffRouter from "./modules/tariff/tariff.router";

const router = Router();

router.use('/activity', activityRouter);
router.use('/application', applicationRouter);
router.use('/auth', authRouter);
router.use('/event', eventRouter);
router.use('/institute', instituteRouter);
router.use('/structure', structureRouter)
router.use('/student', studentRouter);
router.use('/tariff', tariffRouter);

export default router;