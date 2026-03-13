import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3001,
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://prospector:prospector123@localhost:5432/prospector',
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY || '',
  pricing: {
    textSearchPer1k: Number(process.env.GOOGLE_TEXT_SEARCH_PRICE_PER_1K) || 0,
    placeDetailsPer1k: Number(process.env.GOOGLE_PLACE_DETAILS_PRICE_PER_1K) || 17,
  },
};
