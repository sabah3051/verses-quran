import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quranRouter from "./quran";
import videosRouter from "./videos";
import bookmarksRouter from "./bookmarks";
import qafRouter from "./qaf";
import quranAiRouter from "./quranAi";
import propheticRecitationsRouter from "./propheticRecitations";
import seerahRouter from "./seerah";
import unifiedSearchRouter from "./unifiedSearch";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quranRouter);
router.use(videosRouter);
router.use(bookmarksRouter);
router.use(qafRouter);
router.use(quranAiRouter);
router.use(propheticRecitationsRouter);
router.use(seerahRouter);
router.use(unifiedSearchRouter);

export default router;
