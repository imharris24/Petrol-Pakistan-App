export type FuelId = 'petrol' | 'diesel';

export type FuelUnit = 'litre' | 'kg';

export type FuelProduct = {
  id: FuelId;
  name: string;
  shortName: string;
  price: number;
  previousPrice?: number;
  change?: number;
  changePercent?: number;
  effectiveDate: string;
  unit: FuelUnit;
};

export type AutoOnesPrice = {
  fuel: string;
  slug: string;
  price_pkr: number;
  change_pkr: number | null;
  effective_date: string;
  price_updated_at: string;
};

export type AutoOnesResponse = {
  source: string;
  unit: string;
  provider: string;
  docs: string;
  prices: AutoOnesPrice[];
};

export type AutoOnesHistoryRow = {
  effective_date: string;
  price_pkr: string;
  change_pkr: string | null;
  source: string;
};

export type AutoOnesHistoryResponse = {
  fuel: string;
  slug: string;
  view: string;
  unit: string;
  provider: string;
  rows: AutoOnesHistoryRow[];
};

export type FuelHistoryRecord = {
  date: string;
  price: number;
};

export type FuelPricesState = {
  products: FuelProduct[];
  lastSynced: string | null;
  isLoading: boolean;
  error: string | null;
};
