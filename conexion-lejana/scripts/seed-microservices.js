/**
 * Seed para microservicios - ejecutar con MongoDB local
 * Crea usuarios y badges en las bases de datos correspondientes
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const authUri = process.env.AUTH_MONGODB_URI || "mongodb://localhost:27017/auth-db";
const coupleUri = process.env.COUPLE_MONGODB_URI || "mongodb://localhost:27017/couple-db";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  coupleId: mongoose.Schema.Types.ObjectId,
  createdAt: { type: Date, default: Date.now }
});

const badgeSchema = new mongoose.Schema({
  name: String,
  description: String,
  conditionType: String,
  threshold: Number
});

const badges = [
  { name: "Primeros pasos", description: "7 días juntos", conditionType: "daysTogether", threshold: 7 },
  { name: "Un mes", description: "30 días juntos", conditionType: "daysTogether", threshold: 30 },
  { name: "Tareas 5", description: "5 tareas completadas", conditionType: "tasksCompleted", threshold: 5 },
  { name: "Meta 1", description: "Primera meta lograda", conditionType: "goalsAchieved", threshold: 1 }
];

async function seed() {
  const User = mongoose.model("User", userSchema);
  const Badge = mongoose.model("Badge", badgeSchema);

  await mongoose.connect(authUri);
  const hashed = await bcrypt.hash("123456", 10);
  const jesus = await User.findOneAndUpdate(
    { email: "jesusgomezmon@gmail.com" },
    { name: "Jesus Gomez", email: "jesusgomezmon@gmail.com", password: hashed },
    { upsert: true, new: true }
  );
  const noa = await User.findOneAndUpdate(
    { email: "Noa@gmail.com" },
    { name: "Noa", email: "Noa@gmail.com", password: hashed },
    { upsert: true, new: true }
  );
  console.log("Usuarios:", jesus.email, noa.email);

  await mongoose.disconnect();
  await mongoose.connect(coupleUri);
  await Badge.deleteMany({});
  await Badge.insertMany(badges);
  console.log("Badges creados:", badges.length);

  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
