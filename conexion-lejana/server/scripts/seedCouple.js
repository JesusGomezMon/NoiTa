import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Couple from "../models/Couple.js";

const jesus = {
  name: "Jesus Gomez",
  email: "jesusgomezmon@gmail.com",
  password: "123456"
};

const noa = {
  name: "Noa",
  email: "Noa@gmail.com",
  password: "123456"
};

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  let jesusUser = await User.findOne({ email: jesus.email });
  if (!jesusUser) {
    const hashed = await bcrypt.hash(jesus.password, 10);
    jesusUser = await User.create({ ...jesus, password: hashed });
    console.log("Usuario creado:", jesus.email);
  }

  let noaUser = await User.findOne({ email: noa.email });
  if (!noaUser) {
    const hashed = await bcrypt.hash(noa.password, 10);
    noaUser = await User.create({ ...noa, password: hashed });
    console.log("Usuario creado:", noa.email);
  }

  if (jesusUser.coupleId && noaUser.coupleId) {
    console.log("Ya tienen pareja asignada.");
    process.exit(0);
    return;
  }

  const couple = await Couple.create({
    user1: jesusUser._id,
    user2: noaUser._id,
    anniversaryDate: new Date()
  });

  jesusUser.coupleId = couple._id;
  noaUser.coupleId = couple._id;
  await jesusUser.save();
  await noaUser.save();

  console.log("Pareja creada: Jesus + Noa");
  console.log("Jesus:", jesus.email, "| Noa:", noa.email);
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
