import { query } from '../infra/database/pool';
import { CreateLeadDto, LeadFiltersDto } from '../domain/interfaces/dtos';
import { LeadStatus } from '../domain/entities/leadStatus';

interface LeadRow {
  id: string;
  place_id: string | null;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  segment: string;
  city: string;
  classification: string;
  status: string;
  response_time_ms: number | null;
  has_title: boolean | null;
  has_meta_description: boolean | null;
  has_headings: boolean | null;
  is_spa_no_ssr: boolean | null;
  site_builder_name: string | null;
  title_content: string | null;
  meta_description_content: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

const toEntity = (row: LeadRow) => ({
  id: row.id,
  placeId: row.place_id,
  name: row.name,
  address: row.address,
  phone: row.phone,
  email: row.email,
  website: row.website,
  segment: row.segment,
  city: row.city,
  classification: row.classification,
  status: row.status,
  responseTimeMs: row.response_time_ms,
  hasTitle: row.has_title,
  hasMetaDescription: row.has_meta_description,
  hasHeadings: row.has_headings,
  isSpaNoSsr: row.is_spa_no_ssr,
  siteBuilderName: row.site_builder_name,
  titleContent: row.title_content,
  metaDescriptionContent: row.meta_description_content,
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const LeadRepository = {
  create: async (data: CreateLeadDto) => {
    const result = await query(
      `INSERT INTO leads (
        place_id, name, address, phone, email, website, segment, city,
        classification, response_time_ms, has_title, has_meta_description,
        has_headings, is_spa_no_ssr, site_builder_name, title_content, meta_description_content
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        data.placeId ?? null,
        data.name,
        data.address ?? null,
        data.phone ?? null,
        data.email ?? null,
        data.website ?? null,
        data.segment,
        data.city,
        data.classification,
        data.responseTimeMs ?? null,
        data.hasTitle ?? null,
        data.hasMetaDescription ?? null,
        data.hasHeadings ?? null,
        data.isSpaNoSsr ?? null,
        data.siteBuilderName ?? null,
        data.titleContent ?? null,
        data.metaDescriptionContent ?? null,
      ],
    );
    return toEntity(result.rows[0]);
  },

  findById: async (id: string) => {
    const result = await query('SELECT * FROM leads WHERE id = $1', [id]);
    return result.rows[0] ? toEntity(result.rows[0]) : null;
  },

  findByPlaceId: async (placeId: string) => {
    const result = await query('SELECT * FROM leads WHERE place_id = $1', [placeId]);
    return result.rows[0] ? toEntity(result.rows[0]) : null;
  },

  findAll: async (filters: LeadFiltersDto) => {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters.classification) {
      conditions.push(`classification = $${paramIndex++}`);
      params.push(filters.classification);
    }
    if (filters.status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(filters.status);
    }
    if (filters.segment) {
      conditions.push(`segment ILIKE $${paramIndex++}`);
      params.push(`%${filters.segment}%`);
    }
    if (filters.city) {
      conditions.push(`city ILIKE $${paramIndex++}`);
      params.push(`%${filters.city}%`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(`SELECT * FROM leads ${where} ORDER BY created_at DESC`, params);
    return result.rows.map(toEntity);
  },

  updateStatus: async (id: string, status: LeadStatus) => {
    const result = await query(
      'UPDATE leads SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id],
    );
    return result.rows[0] ? toEntity(result.rows[0]) : null;
  },

  updateNotes: async (id: string, notes: string) => {
    const result = await query(
      'UPDATE leads SET notes = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [notes, id],
    );
    return result.rows[0] ? toEntity(result.rows[0]) : null;
  },

  countByClassification: async (): Promise<Record<string, number>> => {
    const result = await query(
      'SELECT classification, COUNT(*)::int as count FROM leads GROUP BY classification',
    );
    return Object.fromEntries(result.rows.map((r: any) => [r.classification, r.count]));
  },

  countByStatus: async (): Promise<Record<string, number>> => {
    const result = await query('SELECT status, COUNT(*)::int as count FROM leads GROUP BY status');
    return Object.fromEntries(result.rows.map((r: any) => [r.status, r.count]));
  },

  count: async (): Promise<number> => {
    const result = await query('SELECT COUNT(*)::int as count FROM leads');
    return result.rows[0].count;
  },
};
