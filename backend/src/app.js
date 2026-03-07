import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";
import passport from "./utils/passport.js";

import { getAllowedOrigins, isOriginAllowed } from "./utils/origins.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";


const app = express();

app.disable("x-powered-by");

// Render (and most PaaS) runs behind a proxy/load balancer.
// Needed for correct IP/secure handling.
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// app.use -> .use is used to deal with Middlewares and Configurations.
const allowedOrigins = getAllowedOrigins();
app.use(cors({
    origin: (origin, callback) => {
        if (isOriginAllowed(origin, allowedOrigins)) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));

app.use(helmet());
app.use(compression());

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

//configuring the limit of Json that can be accepted. This data comes from user filled forms. Form data comes as json
app.use(express.json({
    limit: "16kb"
}));

//with extended we can send nested objects in the request body, not highly used. This config tells express that data may also come from url, so handle that as well : mostly this data comes because of the GET request.
app.use(express.urlencoded({extended: true, limit: "16kb"}));

//used to store static files like images, css, js, etc. within my local server in public named file, used while dealing with multer and Cloudinary file uploads
app.use(express.static("public"));

//cookie parser is used to read imp cookies from users browser and update them as well, basically performing CRUD ops over the users cookies
app.use(cookieParser());

// Initialize Passport (no sessions - we use JWT)
app.use(passport.initialize());



//routes import
import userRouter from './routes/user.routes.js'
import postRouter from './routes/post.routes.js'
import messageRouter from './routes/message.routes.js'
import meetingsRouter from './routes/meetings.routes.js'
import likeRouter from './routes/like.routes.js'
import groupMemberRouter from './routes/groupMember.routes.js'
import groupRouter from './routes/group.routes.js'
import commentRouter from './routes/comment.routes.js'
import communitiesRouter from './routes/communities.routes.js'

//before when we satrted the course we had all the routes and their controllers in a single file only, but now since we have separated routes and controllers into different files, we have to import the routes here in app.js as middlewares.
//as now we have separated routes and controllers, so we have to import the routes as Middlewares, and so we use "app.use()"
//when the "users" endpoint will be hitted the control will be passed to "userRouter" and it will take us to "user.route.js"

app.use("/api/v1/users", userRouter) //this creates the url: http://localhost:8000/api/v1/users/register
app.use("/api/v1/post", postRouter)
app.use("/api/v1/message", messageRouter)
app.use("/api/v1/meetings", meetingsRouter)
app.use("/api/v1/like", likeRouter)
app.use("/api/v1/groupMember", groupMemberRouter)
app.use("/api/v1/group", groupRouter)
app.use("/api/v1/comment", commentRouter)
app.use("/api/v1/communities", communitiesRouter)

app.use(notFoundHandler);
app.use(errorHandler);
export { app }