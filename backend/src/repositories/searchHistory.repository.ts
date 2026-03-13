import { query } from '../infra/database/pool';

const toEntity = (row: any) => ({
  id: row.id,
  segment: row.segment,
  city: row.city,
  totalFound: row.total_found,
  leadsGenerated: row.leads_generated,
  createdAt: row.created_at,
});

export const SearchHistoryRepository = {
  create: async (segment: string, city: string, totalFound: number, leadsGenerated: number) => {
    const result = await query(
      `INSERT INTO search_history (segment, city, total_found, leads_generated)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [segment, city, totalFound, leadsGenerated],
    );
    return toEntity(result.rows[0]);
  },

  findRecent: async (limit: number) => {
    const result = await query('SELECT * FROM search_history ORDER BY created_at DESC LIMIT $1', [
      limit,
    ]);
    return result.rows.map(toEntity);
  },
};
