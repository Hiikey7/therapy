import dbConnect from "../lib/mongodb";
import User from "../lib/models/User";
import mongoose from "mongoose"; // Re-adding this import
import dotenv from "dotenv";

dotenv.config();

async function createAdminUser() {
  await dbConnect();

  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "adminpassword";
  const adminUsername = process.env.ADMIN_USERNAME || "admin";

  try {
    let adminUser = await User.findOne({ email: adminEmail });

    if (adminUser) {
      console.log(`Admin user with email ${adminEmail} already exists.`);
    } else {
      adminUser = await User.create({
        username: adminUsername,
        email: adminEmail,
        password: adminPassword,
        role: "admin",
      });
      console.log(`Admin user ${adminUsername} created successfully.`);
    }
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    (await dbConnect()).connection.close();
  }
}

createAdminUser();
