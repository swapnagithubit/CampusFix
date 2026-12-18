import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import User from "./models/User.js";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const { ADMIN_NAME = "Campus Admin", ADMIN_EMAIL = "admin@campus.edu", ADMIN_PASSWORD = "Admin@12345" } = process.env;
await mongoose.connect(process.env.MONGODB_URI);
if (await User.findOne({ email: ADMIN_EMAIL })) console.log("Admin already exists:", ADMIN_EMAIL);
else { await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" }); console.log("Admin created:", ADMIN_EMAIL); }
await mongoose.disconnect();
