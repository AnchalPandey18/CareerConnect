import bcrypt from "bcryptjs";
import pool, { withTransaction } from "./pool.js";
import { demoAccounts, demoPhone } from "./demoAccounts.js";

try {
    const created = await withTransaction(async (client) => {
        // Serialize concurrent runs without locking unrelated accounts.
        await client.query("SELECT pg_advisory_xact_lock(hashtext('careerconnect.demo.seed'))");
        let count = 0;
        for (const { role, fullname, email, password } of demoAccounts) {
            const { rows } = await client.query(
                "SELECT role, phone_number, password_hash FROM users WHERE lower(email) = $1 FOR UPDATE",
                [email]
            );
            if (rows.length) {
                const [existing] = rows;
                if (rows.length !== 1 || existing.phone_number !== demoPhone ||
                    existing.role !== role || !(await bcrypt.compare(password, existing.password_hash))) {
                    throw new Error(`Conflicting account for ${email}. Refusing to overwrite it.`);
                }
                continue;
            }

            const hash = await bcrypt.hash(password, 10);
            await client.query(
                `INSERT INTO users (fullname, email, phone_number, password_hash, role, is_verified, bio)
                 VALUES ($1, $2, $3, $4, $5, TRUE, 'Read-only CareerConnect demo account')`,
                [fullname, email, demoPhone, hash, role]
            );
            count++;
        }
        return count;
    });
    console.log(`Demo accounts ready: ${created} created, ${demoAccounts.length - created} unchanged.`);
} catch (error) {
    console.error("Demo seed failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
