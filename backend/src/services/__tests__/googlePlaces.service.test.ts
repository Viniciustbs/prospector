import axios from 'axios';
import { GooglePlacesService } from '../googlePlaces.service';

jest.mock('axios');
jest.mock('../../configs/config', () => ({
  config: { googlePlacesApiKey: 'test-api-key' },
}));
jest.mock('../../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('GooglePlacesService', () => {
  describe('searchPlaces', () => {
    const textSearchResponse = {
      data: {
        results: [{ place_id: 'p1' }, { place_id: 'p2' }],
      },
    };

    const detailResponse1 = {
      data: {
        result: {
          place_id: 'p1',
          name: 'Restaurant 1',
          formatted_address: 'Rua A, 123',
          formatted_phone_number: '(11) 1234-5678',
          website: 'http://restaurant1.com',
        },
      },
    };

    const detailResponse2 = {
      data: {
        result: {
          place_id: 'p2',
          name: 'Restaurant 2',
          formatted_address: 'Rua B, 456',
          formatted_phone_number: undefined,
          website: undefined,
        },
      },
    };

    it('should search places and return detailed results with apiCalls', async () => {
      mockedAxios.get
        .mockResolvedValueOnce(textSearchResponse)
        .mockResolvedValueOnce(detailResponse1)
        .mockResolvedValueOnce(detailResponse2);

      const result = await GooglePlacesService.searchPlaces('restaurante', 'São Paulo');

      expect(result.places).toHaveLength(2);
      expect(result.places[0]).toEqual({
        placeId: 'p1',
        name: 'Restaurant 1',
        address: 'Rua A, 123',
        phone: '(11) 1234-5678',
        website: 'http://restaurant1.com',
      });
      expect(result.places[1]).toEqual({
        placeId: 'p2',
        name: 'Restaurant 2',
        address: 'Rua B, 456',
        phone: undefined,
        website: undefined,
      });
      expect(result.apiCalls).toEqual({ textSearch: 1, placeDetails: 2 });
    });

    it('should build correct search query', async () => {
      mockedAxios.get.mockResolvedValueOnce({ data: { results: [] } });

      await GooglePlacesService.searchPlaces('padaria', 'Curitiba');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('textsearch/json'),
        expect.objectContaining({
          params: {
            query: 'padaria em Curitiba',
            key: 'test-api-key',
            language: 'pt-BR',
          },
        }),
      );
    });

    it('should return empty places and zero apiCalls when no results', async () => {
      mockedAxios.get.mockResolvedValueOnce({ data: { results: [] } });

      const result = await GooglePlacesService.searchPlaces('xyz', 'cidade');
      expect(result.places).toEqual([]);
      expect(result.apiCalls).toEqual({ textSearch: 1, placeDetails: 0 });
    });

    it('should filter out null detail responses', async () => {
      mockedAxios.get
        .mockResolvedValueOnce({ data: { results: [{ place_id: 'p1' }] } })
        .mockResolvedValueOnce({ data: { result: null } });

      const result = await GooglePlacesService.searchPlaces('restaurante', 'SP');
      expect(result.places).toEqual([]);
      expect(result.apiCalls).toEqual({ textSearch: 1, placeDetails: 1 });
    });

    it('should handle detail fetch errors gracefully', async () => {
      mockedAxios.get
        .mockResolvedValueOnce({ data: { results: [{ place_id: 'p1' }, { place_id: 'p2' }] } })
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(detailResponse2);

      const result = await GooglePlacesService.searchPlaces('restaurante', 'SP');
      expect(result.places).toHaveLength(1);
      expect(result.places[0].name).toBe('Restaurant 2');
    });

    it('should handle missing results in response data', async () => {
      mockedAxios.get.mockResolvedValueOnce({ data: {} });

      const result = await GooglePlacesService.searchPlaces('restaurante', 'SP');
      expect(result.places).toEqual([]);
    });
  });
});
