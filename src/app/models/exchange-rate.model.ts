export interface ExchangeRateResponse {
  result: string;
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base_code: string;
  conversion_rates: { [key: string]: number };
}

export interface HistoricalRate {
  date: string;
  rates: { [key: string]: number };
}

export interface Currency {
  code: string;
  name: string;
}

/** Response from /v6/{key}/codes */
export interface CodesResponse {
  result: string;
  supported_codes: [string, string][]; // [code, name][]
}
