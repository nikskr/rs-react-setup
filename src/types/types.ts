export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'error' | 'success';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units; // per-location, chosen at search time
  weather?: { tempC: number; code: number; fetchedAt: number }; // cached result
  status: Status; // per-item fetch lifecycle
  error?: string;
}

export interface ResultsLocationResponse {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  feature_code: string;
  country_code: string;
  admin1_id: number;
  admin2_id: number;
  admin3_id: number;
  admin4_id: number;
  timezone: string;
  population: number;
  postcodes: string[];
  country_id: number;
  country: string;
  admin1: string;
  admin2: string;
  admin3: string;
  admin4: string;
}

export interface LocationDataResponse {
  results?: ResultsLocationResponse[];
  generationtime_ms: number;
}

export interface WeatherDataResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: {
    time: string;
    interval: string;
    temperature_2m: string;
    weather_code: string;
  };
  current: {
    time: string;
    interval: number;
    temperature_2m: number;
    weather_code: number;
  };
}

export interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  temperature: number;
  code: number;
  fetchedAt: number;
}
