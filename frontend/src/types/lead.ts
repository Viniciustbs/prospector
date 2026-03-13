export interface Lead {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  segment: string;
  city: string;
  classification: string;
  status: string;
  responseTimeMs: number | null;
  hasTitle: boolean | null;
  hasMetaDescription: boolean | null;
  hasHeadings: boolean | null;
  isSpaNoSsr: boolean | null;
  siteBuilderName: string | null;
  notes: string | null;
  createdAt: string;
}
