import axios from 'axios';
import { config } from '../configs/config';
import { PlaceResult } from '../domain/interfaces/dtos';
import { logger } from '../infra/logger';

const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

export interface GooglePlacesResult {
  places: PlaceResult[];
  apiCalls: { textSearch: number; placeDetails: number };
}

export const GooglePlacesService = {
  searchPlaces: async (segment: string, city: string): Promise<GooglePlacesResult> => {
    const searchQuery = `${segment} em ${city}`;

    logger.info({ query: searchQuery }, 'Google Places Text Search');

    const response = await axios.get(`${BASE_URL}/textsearch/json`, {
      params: { query: searchQuery, key: config.googlePlacesApiKey, language: 'pt-BR' },
    });

    const places = response.data.results || [];

    logger.info({ count: places.length }, 'Text Search retornou resultados');

    const detailed = await Promise.all(
      places.map((place: any) => fetchPlaceDetails(place.place_id)),
    );

    const filtered = detailed.filter(Boolean) as PlaceResult[];

    return {
      places: filtered,
      apiCalls: { textSearch: 1, placeDetails: places.length },
    };
  },
};

const fetchPlaceDetails = async (placeId: string): Promise<PlaceResult | null> => {
  try {
    logger.debug({ placeId }, 'Buscando detalhes do lugar');

    const response = await axios.get(`${BASE_URL}/details/json`, {
      params: {
        place_id: placeId,
        fields: 'place_id,name,formatted_address,formatted_phone_number,website',
        key: config.googlePlacesApiKey,
        language: 'pt-BR',
      },
    });

    const detail = response.data.result;
    if (!detail) return null;

    return {
      placeId: detail.place_id,
      name: detail.name,
      address: detail.formatted_address || '',
      phone: detail.formatted_phone_number,
      website: detail.website,
    };
  } catch (error) {
    logger.warn({ placeId, err: error }, 'Falha ao buscar detalhes do lugar');
    return null;
  }
};
