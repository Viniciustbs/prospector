import { IncorrectRequest } from '../../../errors';
import { logger } from '../../../infra/logger';
import { ApiUsageLogRepository } from '../../../repositories/apiUsageLog.repository';
import { LeadRepository } from '../../../repositories/lead.repository';
import { SearchHistoryRepository } from '../../../repositories/searchHistory.repository';
import { GooglePlacesService } from '../../../services/googlePlaces.service';
import { SiteAnalyzerService } from '../../../services/siteAnalyzer.service';
import { Classification } from '../../entities/classification';
import { classify } from '../../entities/siteAnalysis';
import { CreateLeadDto, SearchRequestDto } from '../../interfaces/dtos';

export const prospectBySegment = async ({ segment, city }: SearchRequestDto) => {
  validateInput(segment, city);

  logger.info({ segment, city }, 'Iniciando prospecção');

  const { places, apiCalls } = await GooglePlacesService.searchPlaces(segment, city);
  const leads = await analyzeAndClassifyPlaces(places, segment, city);
  const qualifiedLeads = leads.filter((l) => l.classification !== Classification.ADEQUATE);

  const siteAnalysisCalls = places.filter((p) => p.website).length;
  const savedCount = await persistNewLeads(qualifiedLeads);

  const searchHistory = await SearchHistoryRepository.create(
    segment,
    city,
    places.length,
    savedCount,
  );

  await ApiUsageLogRepository.create({
    searchHistoryId: searchHistory.id,
    textSearchCalls: apiCalls.textSearch,
    placeDetailsCalls: apiCalls.placeDetails,
    siteAnalysisCalls,
  });

  logger.info(
    {
      segment,
      city,
      totalFound: places.length,
      leadsGenerated: savedCount,
      apiCalls: { ...apiCalls, siteAnalysis: siteAnalysisCalls },
    },
    'Prospecção concluída',
  );

  return {
    totalFound: places.length,
    leadsGenerated: savedCount,
    leads: qualifiedLeads,
  };
};

const validateInput = (segment: string, city: string): void => {
  if (!segment?.trim()) throw new IncorrectRequest('Segmento é obrigatório');
  if (!city?.trim()) throw new IncorrectRequest('Cidade é obrigatória');
};

const analyzeAndClassifyPlaces = async (
  places: { placeId: string; name: string; address: string; phone?: string; website?: string }[],
  segment: string,
  city: string,
): Promise<CreateLeadDto[]> => {
  const results: CreateLeadDto[] = [];

  for (const place of places) {
    const lead = await analyzePlace(place, segment, city);
    results.push(lead);
  }

  return results;
};

const analyzePlace = async (
  place: { placeId: string; name: string; address: string; phone?: string; website?: string },
  segment: string,
  city: string,
): Promise<CreateLeadDto> => {
  if (!place.website) {
    return buildLead(place, segment, city, Classification.NO_SITE);
  }

  const analysis = await SiteAnalyzerService.analyze(place.website);

  const classification = classify({
    hasWebsite: true,
    responseTimeMs: analysis.responseTimeMs,
    isSpaNoSsr: analysis.isSpaNoSsr,
    siteBuilderName: analysis.siteBuilderName,
    hasTitle: analysis.hasTitle,
    hasMetaDescription: analysis.hasMetaDescription,
    hasHeadings: analysis.hasHeadings,
  });

  return buildLead(place, segment, city, classification, analysis);
};

const buildLead = (
  place: { placeId: string; name: string; address: string; phone?: string; website?: string },
  segment: string,
  city: string,
  classification: Classification,
  analysis?: {
    responseTimeMs: number;
    hasTitle: boolean;
    hasMetaDescription: boolean;
    hasHeadings: boolean;
    isSpaNoSsr: boolean;
    siteBuilderName: string | null;
    titleContent: string | null;
    metaDescriptionContent: string | null;
  },
): CreateLeadDto => ({
  placeId: place.placeId,
  name: place.name,
  address: place.address,
  phone: place.phone,
  website: place.website,
  segment,
  city,
  classification,
  responseTimeMs: analysis?.responseTimeMs,
  hasTitle: analysis?.hasTitle,
  hasMetaDescription: analysis?.hasMetaDescription,
  hasHeadings: analysis?.hasHeadings,
  isSpaNoSsr: analysis?.isSpaNoSsr,
  siteBuilderName: analysis?.siteBuilderName ?? undefined,
  titleContent: analysis?.titleContent,
  metaDescriptionContent: analysis?.metaDescriptionContent,
});

const persistNewLeads = async (leads: CreateLeadDto[]): Promise<number> => {
  let count = 0;

  for (const lead of leads) {
    const exists = lead.placeId ? await LeadRepository.findByPlaceId(lead.placeId) : null;
    if (!exists) {
      await LeadRepository.create(lead);
      count++;
    }
  }

  return count;
};
