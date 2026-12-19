import { query } from "../pool.js";

const formatCompanyRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        description: row.description || "",
        website: row.website || "",
        location: row.location || "",
        logo: row.logo_url || "",
        logoPublicId: row.logo_public_id || "",
        userId: row.user_id,
        isVerified: row.is_verified,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
};

export const findCompanyByName = async (name) => {
    const { rows } = await query(
        `SELECT * FROM companies WHERE LOWER(name) = LOWER($1)`,
        [name]
    );
    return formatCompanyRow(rows[0]);
};

export const createCompany = async ({ name, userId }) => {
    const { rows } = await query(
        `INSERT INTO companies (name, user_id)
         VALUES ($1, $2)
         RETURNING *`,
        [name, userId]
    );
    return formatCompanyRow(rows[0]);
};

export const findCompaniesByUserId = async (userId) => {
    const { rows } = await query(
        `SELECT * FROM companies
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
    );
    return rows.map(formatCompanyRow);
};

export const findCompanyById = async (companyId) => {
    const { rows } = await query(
        `SELECT * FROM companies WHERE id = $1`,
        [companyId]
    );
    return formatCompanyRow(rows[0]);
};

export const updateCompanyById = async (
    companyId,
    { name, description, website, location, logoUrl, logoPublicId }
) => {
    const fields = ["name = $1", "description = $2", "website = $3", "location = $4"];
    const values = [name, description || "", website || "", location || ""];
    let idx = 5;

    if (logoUrl !== undefined) {
        fields.push(`logo_url = $${idx++}`);
        values.push(logoUrl);
    }
    if (logoPublicId !== undefined) {
        fields.push(`logo_public_id = $${idx++}`);
        values.push(logoPublicId);
    }

    values.push(companyId);

    const { rows } = await query(
        `UPDATE companies
         SET ${fields.join(", ")}
         WHERE id = $${idx}
         RETURNING *`,
        values
    );
    return formatCompanyRow(rows[0]);
};
