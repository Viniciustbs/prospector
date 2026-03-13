CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE lead_classification AS ENUM (
  'no_site',
  'site_builder',
  'spa_no_ssr',
  'slow_site',
  'weak_seo',
  'adequate'
);

CREATE TYPE lead_status AS ENUM (
  'new',
  'contacted',
  'proposal_sent',
  'negotiating',
  'converted',
  'discarded'
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500),
  phone VARCHAR(50),
  email VARCHAR(255),
  website VARCHAR(500),
  segment VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  classification lead_classification NOT NULL,
  status lead_status NOT NULL DEFAULT 'new',
  response_time_ms INTEGER,
  has_title BOOLEAN,
  has_meta_description BOOLEAN,
  has_headings BOOLEAN,
  is_spa_no_ssr BOOLEAN,
  title_content VARCHAR(500),
  meta_description_content VARCHAR(1000),
  site_builder_name VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  total_found INTEGER NOT NULL DEFAULT 0,
  leads_generated INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE api_usage_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  search_history_id UUID REFERENCES search_history(id),
  text_search_calls INTEGER NOT NULL DEFAULT 0,
  place_details_calls INTEGER NOT NULL DEFAULT 0,
  site_analysis_calls INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_leads_classification ON leads(classification);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_segment ON leads(segment);
CREATE INDEX idx_leads_city ON leads(city);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_api_usage_log_created_at ON api_usage_log(created_at DESC);
