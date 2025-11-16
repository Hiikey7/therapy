import mongoose from "mongoose";
import User from "../lib/models/User";
import dbConnect from "@/lib/mongodb";

async function clearDatabase() {
  await dbConnect();

  try {
    await User.deleteMany({});
    console.log("All users removed from database.");
  } catch (error) {
    console.error("Error clearing database:", error);
  } finally {
    mongoose.connection.close();
  }
}

clearDatabase();
