import express from 'express'
import isAuth from '../middlewares/auth.middleware.js';
import { askToAssistant } from '../controllers/assistant.controller.js';
import { closeyoutube, openYouTube, playYoutube } from '../controllers/puppetter.controller.js';

const assistantRouter = express.Router();

assistantRouter.post("/asktoassistant", isAuth, askToAssistant);
assistantRouter.post("/openyoutube", openYouTube);
assistantRouter.post("/closeyoutube", closeyoutube);
assistantRouter.post("/playyoutube", playYoutube);





export default assistantRouter;