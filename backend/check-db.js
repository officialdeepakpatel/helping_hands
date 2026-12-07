// Run:  node check-db.js   (inside the backend folder)
import "dotenv/config";
import dns from "dns/promises";
import net from "net";
import mongoose from "mongoose";

const uri = process.env.MONGO_URI || "";
console.log("1) MONGO_URI found in .env:", uri ? "YES" : "NO  <-- .env file is empty or missing");
if (!uri) process.exit(1);
console.log("   starts with:", uri.slice(0, 20) + "...  (password hidden)");

const host = uri.split("@")[1]?.split("/")[0]?.split("?")[0];
console.log("   cluster host:", host);
const auth = uri.split("://")[1]?.split("@")[0] || "";
const [user, pass = ""] = auth.split(":");
console.log("   username:", user);
console.log("   password length:", pass.length, "characters");
console.log("   password has < or > :", /[<>]/.test(pass) ? "YES  <-- remove < >" : "no");
console.log("   password has space   :", /\s/.test(pass) ? "YES  <-- remove spaces" : "no");
console.log("   password has @ # / : %:", /[@#/:%]/.test(pass) ? "YES  <-- use only letters+numbers" : "no");

try {
  const records = await dns.resolveSrv(`_mongodb._tcp.${host}`);
  console.log("2) DNS lookup: OK ->", records.length, "servers");

  for (const r of records) {
    const ok = await new Promise((resolve) => {
      const socket = net.connect(27017, r.name);
      socket.setTimeout(5000);
      socket.on("connect", () => { socket.destroy(); resolve(true); });
      socket.on("timeout", () => { socket.destroy(); resolve(false); });
      socket.on("error", () => resolve(false));
    });
    console.log(`3) Port 27017 to ${r.name}: ${ok ? "OPEN" : "BLOCKED"}`);
  }
} catch (e) {
  console.log("2) DNS lookup FAILED:", e.code, "<-- your internet/DNS cannot find the cluster");
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log("4) MongoDB login: SUCCESS - connected to database:", mongoose.connection.name);
} catch (e) {
  console.log("4) MongoDB login FAILED:", e.message);
  // the real reason for each server
  for (const [name, server] of e.reason?.servers || []) {
    console.log("   ", name, "->", server.error?.message || server.error || "no error text");
    if (server.error?.cause) console.log("      cause:", server.error.cause.message || server.error.cause);
  }
}
process.exit(0);