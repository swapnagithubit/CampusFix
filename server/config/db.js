import mongoose from "mongoose";
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("USER:PASSWORD")) throw new Error("Add your real MongoDB Atlas URI to server/.env.");
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
