import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const user = {
  name: "Jesus Gomez",
  email: "jesusgomezmon@gmail.com",
  password: "123456"
};

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const exists = await User.findOne({ email: user.email });
  if (exists) {
    console.log("El usuario ya existe:", user.email);
    process.exit(0);
    return;
  }
  const hashedPassword = await bcrypt.hash(user.password, 10);
  await User.create({
    ...user,
    password: hashedPassword
  });
  console.log("Usuario creado:", user.email, "| Contraseña: 123456");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
