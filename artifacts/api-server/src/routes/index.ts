import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profileRouter from "./profile";
import skillsRouter from "./skills";
import sessionsRouter from "./sessions";
import resourcesRouter from "./resources";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profileRouter);
router.use(skillsRouter);
router.use(sessionsRouter);
router.use(resourcesRouter);
router.use(dashboardRouter);

export default router;
