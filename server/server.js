// server/server.js
import express from 'express';
import cors from 'cors';
import 'dotenv/config'
import connectDb from './configs/db.js';
import { clerkMiddleware } from '@clerk/express';
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";
import showRouter from './routes/showRouter.js';
import bookingRouter from './routes/bookingRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import userRouter from './routes/userRoutes.js';



const app = express();
const port = 3000;

await connectDb();

//MIDLWARE
app.use(express.json());
app.use(cors());
app.use(clerkMiddleware())

// API Routes
app.get('/', (request, response) => response.send('Server is Live !'));
app.use("/api/inngest", serve({ client: inngest, functions })); //Set up the "/api/inngest" (recommended) routes with the serve handler
app.use("/api/show", showRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);

// Запуск сервера
app.listen(port, console.log(`Server listening at http://localhost:${port}  <-----`))
