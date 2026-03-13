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
import { ProgressEvent } from '../../interfaces/progressEvent';

export const prospectBySegmentStream = async (
  { segment, city }: SearchRequestDto,
  onProgress: (event: ProgressEvent) => void,
) => {
  if (!segment?.trim()) throw new IncorrectRequest('Segmento é obrigatório');
  if (!city?.trim()) throw new IncorrectRequest('Cidade é obrigatória');

  logger.info({ segment, city }, 'Iniciando prospecção (stream)');

  onProgress({ type: 'searching', message: `Buscando "${segment}" em ${city} no Google...` });

  const { places, apiCalls } = await GooglePlacesService.searchPlaces(segment, city);

  onProgress({
    type: 'searching',
    message: `${places.length} empresas encontradas. Iniciando análise...`,
  });

  const leads: CreateLeadDto[] = [];
  let siteAnalysisCalls = 0;

  for (let i = 0; i < places.length; i++) {
    const place = places[i];

    if (!place.website) {
      onProgress({
        type: 'analyzing',
        current: i + 1,
        total: places.length,
        message: `${place.name} — sem site`,
      });

      leads.push(buildLead(place, segment, city, Classification.NO_SITE));
      continue;
    }

    onProgress({
      type: 'analyzing',
      current: i + 1,
      total: places.length,
      message: `Analisando ${place.name} (${place.website})...`,
    });

    siteAnalysisCalls++;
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

    leads.push(buildLead(place, segment, city, classification, analysis));
  }

  const qualifiedLeads = leads.filter((l) => l.classification !== Classification.ADEQUATE);

  onProgress({ type: 'persisting', message: 'Salvando leads no banco de dados...' });

  let savedCount = 0;
  for (const lead of qualifiedLeads) {
    const exists = lead.placeId ? await LeadRepository.findByPlaceId(lead.placeId) : null;
    if (!exists) {
      await LeadRepository.create(lead);
      savedCount++;
    }
  }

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

  const result = {
    totalFound: places.length,
    leadsGenerated: savedCount,
    leads: qualifiedLeads,
  };

  logger.info(
    {
      segment,
      city,
      totalFound: places.length,
      leadsGenerated: savedCount,
      apiCalls: { ...apiCalls, siteAnalysis: siteAnalysisCalls },
    },
    'Prospecção concluída (stream)',
  );

  onProgress({
    type: 'done',
    message: `Concluído! ${savedCount} novos leads gerados de ${places.length} empresas encontradas.`,
    data: result,
  });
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
