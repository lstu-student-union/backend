import 'reflect-metadata'
import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import https from "https";
import * as fs from "node:fs";
import path from "node:path";

const PORT = process.env.PORT || 3000;

https.createServer({
    key: fs.readFileSync(path.join(__dirname, '../../certs/key.key')),
    cert: fs.readFileSync(path.join(__dirname, '../../certs/cert.crt'))
}, app).listen(+PORT,  () => {
    console.log(`🚀 Secure server running at https://localhost:${PORT}`);
})
