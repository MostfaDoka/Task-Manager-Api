import express from "express"
import {getAllTask,getTask,addTask,updateTask,deleteTask} from "../controllers/task.controller.js"
import protect from "../middlewares/auth.middleware.js"

const router = express.Router()  

router.use(protect);
router.route("/")
       .get(getAllTask)
       .post(addTask)

router.route("/:id")
        .get(getTask)
        .patch(updateTask)
        .delete(deleteTask)

export default router;