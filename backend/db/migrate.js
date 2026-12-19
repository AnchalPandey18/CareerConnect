import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./pool.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const run = async () => {
    const command = process.argv[2] || "up";
    try {
        if (command === "up" || command === "all") {
            const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
            await pool.query(schemaSql);
            console.log("Schema applied successfully.");
        }
        if (command === "seed" || command === "all") {
            const seedSql = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");
            await pool.query(seedSql);
            console.log("Seed data applied successfully.");
        }
    } catch (error) {
        console.error("Database migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

run();
