import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { ApiError } from './utils/apiError.js';
import { ApiResponse } from './utils/apiResponse.js';
import dotenv from 'dotenv';
import { connectDB } from './db/database.js';

//.env file config

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.join(__dirname, '.env')
})

//app config

const app = express()

//middleware


app.use(express.json())           //body parser to json
app.use(cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true
}))                               //access backend from frontend with credentials


app.get('/api/v1/', (req, res) => {
    res.status(201).json(new ApiResponse(201, {}, "Server Connection Succesful"))
})

//user router setup

import userRouter from './routes/user.route.js'
app.use('/api/v1/user', userRouter)

//vital router setup

import vitalRouter from './routes/vital.route.js'
app.use('/api/v1/vital', vitalRouter)

//sos alert router setup

import sosAlertRouter from './routes/sosAlert.route.js'
app.use('/api/v1/sos', sosAlertRouter)

//nurse booking router setup

import nurseBookingRouter from './routes/nurseBooking.route.js'
app.use('/api/v1/nurse-booking', nurseBookingRouter)

//error handling middleware

app.use((err, req, res, next) => {
    const statuscode = err instanceof ApiError ? err.statuscode : (err.statuscode || 500)
    const message = err.message || "Internal Server Error"
    return res.status(statuscode).json({
        statuscode,
        data: null,
        message,
        errors: err.errors || [],
        success: false
    })
})


// DB connection

connectDB().then(() => {
    app.on("error", (error) => {
        console.log("Failed to establish connection between app and database.", error)
    })
    app.listen(process.env.PORT || 3000, () => {
        console.log(`Server started at port ${process.env.PORT}`)
    })
}).catch((err) => {
    console.log("database connection failed", err)
})    