import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
const r = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

r.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "That email is already registered." });
    const user = await User.create({ name, email, password, role: "student" });
    res.status(201).json({ token: sign(user), user: out(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
r.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password || ""))) return res.status(401).json({ message: "Wrong email or password." });
    res.json({ token: sign(user), user: out(user) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
r.get("/me", protect, (req, res) => res.json({ user: out(req.user) }));
export default r;
