import { Router } from "express";
import Complaint, { CATEGORIES, STATUSES } from "../models/Complaint.js";
import { protect, adminOnly } from "../middleware/auth.js";
const r = Router();
r.use(protect);

r.post("/", async (req, res) => {
  try {
    if (req.user.role !== "student") return res.status(403).json({ message: "Only students can submit complaints." });
    const { title, description, category, location } = req.body;
    if (!title || !description || !category || !location) return res.status(400).json({ message: "Fill in all fields." });
    if (!CATEGORIES.includes(category)) return res.status(400).json({ message: "Invalid category." });
    res.status(201).json(await Complaint.create({ title, description, category, location, user: req.user._id }));
  } catch (e) { res.status(500).json({ message: e.message }); }
});
r.get("/mine", async (req, res) => {
  res.json(await Complaint.find({ user: req.user._id }).sort("-createdAt"));
});
r.get("/stats", adminOnly, async (_req, res) => {
  const rows = await Complaint.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((x) => (stats[x._id] = x.n));
  res.json({ ...stats, Total: Object.values(stats).reduce((a, b) => a + b, 0) });
});
r.get("/", adminOnly, async (req, res) => {
  const { search, status, category } = req.query;
  const q = {};
  if (STATUSES.includes(status)) q.status = status;
  if (CATEGORIES.includes(category)) q.category = category;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    q.$or = [{ title: rx }, { description: rx }, { location: rx }];
  }
  res.json(await Complaint.find(q).populate("user", "name email").sort("-createdAt"));
});
r.patch("/:id", adminOnly, async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;
    const upd = {};
    if (status !== undefined) { if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status." }); upd.status = status; }
    if (resolutionNote !== undefined) upd.resolutionNote = resolutionNote;
    const c = await Complaint.findByIdAndUpdate(req.params.id, upd, { new: true, runValidators: true }).populate("user", "name email");
    if (!c) return res.status(404).json({ message: "Complaint not found." });
    res.json(c);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
r.delete("/:id", adminOnly, async (req, res) => {
  const c = await Complaint.findByIdAndDelete(req.params.id);
  if (!c) return res.status(404).json({ message: "Complaint not found." });
  res.json({ message: "Deleted." });
});
export default r;
