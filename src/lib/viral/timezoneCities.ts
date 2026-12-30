/**
 * Data-driven global city directory (165 major cities) with verified IANA time zones.
 * No hardcoded UTC offsets — DST transitions are always resolved via Intl.DateTimeFormat.
 */

export type CityRegion =
  | "americas"
  | "europe"
  | "middleEast"
  | "africa"
  | "southAsia"
  | "eastAsia"
  | "southeastAsia"
  | "oceania";

export interface WorldCity {
  id: string;
  city: string;
  countryCode: string; // ISO 3166-1 alpha-2 for Intl.DisplayNames
  iana: string;
  region: CityRegion;
  keywords?: string;
}

export const WORLD_CITIES: readonly WorldCity[] = [
  // Americas (38)
  { id: "new-york", city: "New York", countryCode: "US", iana: "America/New_York", region: "americas", keywords: "nyc est edt" },
  { id: "boston", city: "Boston", countryCode: "US", iana: "America/New_York", region: "americas" },
  { id: "washington-dc", city: "Washington, D.C.", countryCode: "US", iana: "America/New_York", region: "americas", keywords: "dc" },
  { id: "miami", city: "Miami", countryCode: "US", iana: "America/New_York", region: "americas" },
  { id: "atlanta", city: "Atlanta", countryCode: "US", iana: "America/New_York", region: "americas" },
  { id: "philadelphia", city: "Philadelphia", countryCode: "US", iana: "America/New_York", region: "americas" },
  { id: "detroit", city: "Detroit", countryCode: "US", iana: "America/Detroit", region: "americas" },
  { id: "chicago", city: "Chicago", countryCode: "US", iana: "America/Chicago", region: "americas", keywords: "cst cdt" },
  { id: "dallas", city: "Dallas", countryCode: "US", iana: "America/Chicago", region: "americas" },
  { id: "houston", city: "Houston", countryCode: "US", iana: "America/Chicago", region: "americas" },
  { id: "austin", city: "Austin", countryCode: "US", iana: "America/Chicago", region: "americas" },
  { id: "minneapolis", city: "Minneapolis", countryCode: "US", iana: "America/Chicago", region: "americas" },
  { id: "denver", city: "Denver", countryCode: "US", iana: "America/Denver", region: "americas", keywords: "mst mdt" },
  { id: "salt-lake-city", city: "Salt Lake City", countryCode: "US", iana: "America/Denver", region: "americas" },
  { id: "phoenix", city: "Phoenix", countryCode: "US", iana: "America/Phoenix", region: "americas", keywords: "arizona no dst" },
  { id: "los-angeles", city: "Los Angeles", countryCode: "US", iana: "America/Los_Angeles", region: "americas", keywords: "la pst pdt" },
  { id: "san-francisco", city: "San Francisco", countryCode: "US", iana: "America/Los_Angeles", region: "americas", keywords: "sf silicon valley" },
  { id: "seattle", city: "Seattle", countryCode: "US", iana: "America/Los_Angeles", region: "americas" },
  { id: "las-vegas", city: "Las Vegas", countryCode: "US", iana: "America/Los_Angeles", region: "americas" },
  { id: "san-diego", city: "San Diego", countryCode: "US", iana: "America/Los_Angeles", region: "americas" },
  { id: "anchorage", city: "Anchorage", countryCode: "US", iana: "America/Anchorage", region: "americas", keywords: "alaska" },
  { id: "honolulu", city: "Honolulu", countryCode: "US", iana: "Pacific/Honolulu", region: "americas", keywords: "hawaii" },
  { id: "toronto", city: "Toronto", countryCode: "CA", iana: "America/Toronto", region: "americas" },
  { id: "montreal", city: "Montreal", countryCode: "CA", iana: "America/Toronto", region: "americas" },
  { id: "ottawa", city: "Ottawa", countryCode: "CA", iana: "America/Toronto", region: "americas" },
  { id: "vancouver", city: "Vancouver", countryCode: "CA", iana: "America/Vancouver", region: "americas" },
  { id: "calgary", city: "Calgary", countryCode: "CA", iana: "America/Edmonton", region: "americas" },
  { id: "winnipeg", city: "Winnipeg", countryCode: "CA", iana: "America/Winnipeg", region: "americas" },
  { id: "halifax", city: "Halifax", countryCode: "CA", iana: "America/Halifax", region: "americas" },
  { id: "st-johns", city: "St. John's", countryCode: "CA", iana: "America/St_Johns", region: "americas", keywords: "newfoundland half hour" },
  { id: "mexico-city", city: "Mexico City", countryCode: "MX", iana: "America/Mexico_City", region: "americas", keywords: "cdmx" },
  { id: "monterrey", city: "Monterrey", countryCode: "MX", iana: "America/Monterrey", region: "americas" },
  { id: "bogota", city: "Bogotá", countryCode: "CO", iana: "America/Bogota", region: "americas" },
  { id: "medellin", city: "Medellín", countryCode: "CO", iana: "America/Bogota", region: "americas" },
  { id: "lima", city: "Lima", countryCode: "PE", iana: "America/Lima", region: "americas" },
  { id: "santiago", city: "Santiago", countryCode: "CL", iana: "America/Santiago", region: "americas" },
  { id: "buenos-aires", city: "Buenos Aires", countryCode: "AR", iana: "America/Argentina/Buenos_Aires", region: "americas" },
  { id: "sao-paulo", city: "São Paulo", countryCode: "BR", iana: "America/Sao_Paulo", region: "americas" },
  { id: "rio-de-janeiro", city: "Rio de Janeiro", countryCode: "BR", iana: "America/Sao_Paulo", region: "americas" },
  { id: "brasilia", city: "Brasília", countryCode: "BR", iana: "America/Sao_Paulo", region: "americas" },
  { id: "montevideo", city: "Montevideo", countryCode: "UY", iana: "America/Montevideo", region: "americas" },
  { id: "caracas", city: "Caracas", countryCode: "VE", iana: "America/Caracas", region: "americas" },
  { id: "panama-city", city: "Panama City", countryCode: "PA", iana: "America/Panama", region: "americas" },
  { id: "san-jose-cr", city: "San José", countryCode: "CR", iana: "America/Costa_Rica", region: "americas" },
  { id: "san-juan", city: "San Juan", countryCode: "PR", iana: "America/Puerto_Rico", region: "americas" },

  // Europe (42)
  { id: "london", city: "London", countryCode: "GB", iana: "Europe/London", region: "europe", keywords: "uk gmt bst" },
  { id: "manchester", city: "Manchester", countryCode: "GB", iana: "Europe/London", region: "europe" },
  { id: "edinburgh", city: "Edinburgh", countryCode: "GB", iana: "Europe/London", region: "europe" },
  { id: "dublin", city: "Dublin", countryCode: "IE", iana: "Europe/Dublin", region: "europe" },
  { id: "lisbon", city: "Lisbon", countryCode: "PT", iana: "Europe/Lisbon", region: "europe" },
  { id: "porto", city: "Porto", countryCode: "PT", iana: "Europe/Lisbon", region: "europe" },
  { id: "reykjavik", city: "Reykjavík", countryCode: "IS", iana: "Atlantic/Reykjavik", region: "europe" },
  { id: "madrid", city: "Madrid", countryCode: "ES", iana: "Europe/Madrid", region: "europe" },
  { id: "barcelona", city: "Barcelona", countryCode: "ES", iana: "Europe/Madrid", region: "europe" },
  { id: "paris", city: "Paris", countryCode: "FR", iana: "Europe/Paris", region: "europe", keywords: "cet cest" },
  { id: "lyon", city: "Lyon", countryCode: "FR", iana: "Europe/Paris", region: "europe" },
  { id: "brussels", city: "Brussels", countryCode: "BE", iana: "Europe/Brussels", region: "europe" },
  { id: "amsterdam", city: "Amsterdam", countryCode: "NL", iana: "Europe/Amsterdam", region: "europe" },
  { id: "zurich", city: "Zurich", countryCode: "CH", iana: "Europe/Zurich", region: "europe" },
  { id: "geneva", city: "Geneva", countryCode: "CH", iana: "Europe/Zurich", region: "europe" },
  { id: "berlin", city: "Berlin", countryCode: "DE", iana: "Europe/Berlin", region: "europe" },
  { id: "munich", city: "Munich", countryCode: "DE", iana: "Europe/Berlin", region: "europe" },
  { id: "frankfurt", city: "Frankfurt", countryCode: "DE", iana: "Europe/Berlin", region: "europe" },
  { id: "hamburg", city: "Hamburg", countryCode: "DE", iana: "Europe/Berlin", region: "europe" },
  { id: "rome", city: "Rome", countryCode: "IT", iana: "Europe/Rome", region: "europe" },
  { id: "milan", city: "Milan", countryCode: "IT", iana: "Europe/Rome", region: "europe" },
  { id: "vienna", city: "Vienna", countryCode: "AT", iana: "Europe/Vienna", region: "europe" },
  { id: "prague", city: "Prague", countryCode: "CZ", iana: "Europe/Prague", region: "europe" },
  { id: "warsaw", city: "Warsaw", countryCode: "PL", iana: "Europe/Warsaw", region: "europe" },
  { id: "krakow", city: "Kraków", countryCode: "PL", iana: "Europe/Warsaw", region: "europe" },
  { id: "budapest", city: "Budapest", countryCode: "HU", iana: "Europe/Budapest", region: "europe" },
  { id: "copenhagen", city: "Copenhagen", countryCode: "DK", iana: "Europe/Copenhagen", region: "europe" },
  { id: "stockholm", city: "Stockholm", countryCode: "SE", iana: "Europe/Stockholm", region: "europe" },
  { id: "oslo", city: "Oslo", countryCode: "NO", iana: "Europe/Oslo", region: "europe" },
  { id: "helsinki", city: "Helsinki", countryCode: "FI", iana: "Europe/Helsinki", region: "europe" },
  { id: "tallinn", city: "Tallinn", countryCode: "EE", iana: "Europe/Tallinn", region: "europe" },
  { id: "riga", city: "Riga", countryCode: "LV", iana: "Europe/Riga", region: "europe" },
  { id: "vilnius", city: "Vilnius", countryCode: "LT", iana: "Europe/Vilnius", region: "europe" },
  { id: "athens", city: "Athens", countryCode: "GR", iana: "Europe/Athens", region: "europe" },
  { id: "bucharest", city: "Bucharest", countryCode: "RO", iana: "Europe/Bucharest", region: "europe" },
  { id: "sofia", city: "Sofia", countryCode: "BG", iana: "Europe/Sofia", region: "europe" },
  { id: "belgrade", city: "Belgrade", countryCode: "RS", iana: "Europe/Belgrade", region: "europe" },
  { id: "zagreb", city: "Zagreb", countryCode: "HR", iana: "Europe/Zagreb", region: "europe" },
  { id: "kyiv", city: "Kyiv", countryCode: "UA", iana: "Europe/Kyiv", region: "europe" },
  { id: "istanbul", city: "Istanbul", countryCode: "TR", iana: "Europe/Istanbul", region: "europe", keywords: "turkey turkiye" },
  { id: "ankara", city: "Ankara", countryCode: "TR", iana: "Europe/Istanbul", region: "europe" },
  { id: "moscow", city: "Moscow", countryCode: "RU", iana: "Europe/Moscow", region: "europe" },
  { id: "saint-petersburg", city: "Saint Petersburg", countryCode: "RU", iana: "Europe/Moscow", region: "europe" },

  // Middle East & Gulf (18)
  { id: "riyadh", city: "Riyadh", countryCode: "SA", iana: "Asia/Riyadh", region: "middleEast", keywords: "ksa saudi" },
  { id: "jeddah", city: "Jeddah", countryCode: "SA", iana: "Asia/Riyadh", region: "middleEast" },
  { id: "mecca", city: "Makkah", countryCode: "SA", iana: "Asia/Riyadh", region: "middleEast" },
  { id: "dammam", city: "Dammam", countryCode: "SA", iana: "Asia/Riyadh", region: "middleEast" },
  { id: "dubai", city: "Dubai", countryCode: "AE", iana: "Asia/Dubai", region: "middleEast", keywords: "uae gst" },
  { id: "abu-dhabi", city: "Abu Dhabi", countryCode: "AE", iana: "Asia/Dubai", region: "middleEast" },
  { id: "doha", city: "Doha", countryCode: "QA", iana: "Asia/Qatar", region: "middleEast" },
  { id: "kuwait-city", city: "Kuwait City", countryCode: "KW", iana: "Asia/Kuwait", region: "middleEast" },
  { id: "manama", city: "Manama", countryCode: "BH", iana: "Asia/Bahrain", region: "middleEast" },
  { id: "muscat", city: "Muscat", countryCode: "OM", iana: "Asia/Muscat", region: "middleEast" },
  { id: "amman", city: "Amman", countryCode: "JO", iana: "Asia/Amman", region: "middleEast" },
  { id: "beirut", city: "Beirut", countryCode: "LB", iana: "Asia/Beirut", region: "middleEast" },
  { id: "baghdad", city: "Baghdad", countryCode: "IQ", iana: "Asia/Baghdad", region: "middleEast" },
  { id: "jerusalem", city: "Jerusalem", countryCode: "IL", iana: "Asia/Jerusalem", region: "middleEast" },
  { id: "tel-aviv", city: "Tel Aviv", countryCode: "IL", iana: "Asia/Jerusalem", region: "middleEast" },
  { id: "tehran", city: "Tehran", countryCode: "IR", iana: "Asia/Tehran", region: "middleEast", keywords: "half hour" },
  { id: "baku", city: "Baku", countryCode: "AZ", iana: "Asia/Baku", region: "middleEast" },
  { id: "tbilisi", city: "Tbilisi", countryCode: "GE", iana: "Asia/Tbilisi", region: "middleEast" },

  // Africa (18)
  { id: "cairo", city: "Cairo", countryCode: "EG", iana: "Africa/Cairo", region: "africa", keywords: "egypt" },
  { id: "alexandria", city: "Alexandria", countryCode: "EG", iana: "Africa/Cairo", region: "africa" },
  { id: "casablanca", city: "Casablanca", countryCode: "MA", iana: "Africa/Casablanca", region: "africa" },
  { id: "rabat", city: "Rabat", countryCode: "MA", iana: "Africa/Casablanca", region: "africa" },
  { id: "algiers", city: "Algiers", countryCode: "DZ", iana: "Africa/Algiers", region: "africa" },
  { id: "tunis", city: "Tunis", countryCode: "TN", iana: "Africa/Tunis", region: "africa" },
  { id: "tripoli", city: "Tripoli", countryCode: "LY", iana: "Africa/Tripoli", region: "africa" },
  { id: "khartoum", city: "Khartoum", countryCode: "SD", iana: "Africa/Khartoum", region: "africa" },
  { id: "lagos", city: "Lagos", countryCode: "NG", iana: "Africa/Lagos", region: "africa" },
  { id: "abuja", city: "Abuja", countryCode: "NG", iana: "Africa/Lagos", region: "africa" },
  { id: "accra", city: "Accra", countryCode: "GH", iana: "Africa/Accra", region: "africa" },
  { id: "dakar", city: "Dakar", countryCode: "SN", iana: "Africa/Dakar", region: "africa" },
  { id: "nairobi", city: "Nairobi", countryCode: "KE", iana: "Africa/Nairobi", region: "africa" },
  { id: "addis-ababa", city: "Addis Ababa", countryCode: "ET", iana: "Africa/Addis_Ababa", region: "africa" },
  { id: "dar-es-salaam", city: "Dar es Salaam", countryCode: "TZ", iana: "Africa/Dar_es_Salaam", region: "africa" },
  { id: "johannesburg", city: "Johannesburg", countryCode: "ZA", iana: "Africa/Johannesburg", region: "africa" },
  { id: "cape-town", city: "Cape Town", countryCode: "ZA", iana: "Africa/Johannesburg", region: "africa" },
  { id: "kinshasa", city: "Kinshasa", countryCode: "CD", iana: "Africa/Kinshasa", region: "africa" },

  // South Asia (15)
  { id: "mumbai", city: "Mumbai", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia", keywords: "india ist bombay half hour" },
  { id: "delhi", city: "New Delhi", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia", keywords: "india ist" },
  { id: "bengaluru", city: "Bengaluru", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia", keywords: "bangalore ist" },
  { id: "hyderabad", city: "Hyderabad", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia" },
  { id: "chennai", city: "Chennai", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia" },
  { id: "kolkata", city: "Kolkata", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia", keywords: "calcutta" },
  { id: "pune", city: "Pune", countryCode: "IN", iana: "Asia/Kolkata", region: "southAsia" },
  { id: "karachi", city: "Karachi", countryCode: "PK", iana: "Asia/Karachi", region: "southAsia", keywords: "pakistan pkt" },
  { id: "lahore", city: "Lahore", countryCode: "PK", iana: "Asia/Karachi", region: "southAsia" },
  { id: "islamabad", city: "Islamabad", countryCode: "PK", iana: "Asia/Karachi", region: "southAsia" },
  { id: "dhaka", city: "Dhaka", countryCode: "BD", iana: "Asia/Dhaka", region: "southAsia", keywords: "bangladesh" },
  { id: "colombo", city: "Colombo", countryCode: "LK", iana: "Asia/Colombo", region: "southAsia", keywords: "sri lanka half hour" },
  { id: "kathmandu", city: "Kathmandu", countryCode: "NP", iana: "Asia/Kathmandu", region: "southAsia", keywords: "nepal 5:45 45min" },
  { id: "kabul", city: "Kabul", countryCode: "AF", iana: "Asia/Kabul", region: "southAsia", keywords: "half hour" },
  { id: "male", city: "Malé", countryCode: "MV", iana: "Indian/Maldives", region: "southAsia" },

  // East Asia (15)
  { id: "tokyo", city: "Tokyo", countryCode: "JP", iana: "Asia/Tokyo", region: "eastAsia", keywords: "japan jst" },
  { id: "osaka", city: "Osaka", countryCode: "JP", iana: "Asia/Tokyo", region: "eastAsia" },
  { id: "sapporo", city: "Sapporo", countryCode: "JP", iana: "Asia/Tokyo", region: "eastAsia" },
  { id: "seoul", city: "Seoul", countryCode: "KR", iana: "Asia/Seoul", region: "eastAsia", keywords: "korea kst" },
  { id: "busan", city: "Busan", countryCode: "KR", iana: "Asia/Seoul", region: "eastAsia" },
  { id: "beijing", city: "Beijing", countryCode: "CN", iana: "Asia/Shanghai", region: "eastAsia", keywords: "china cst" },
  { id: "shanghai", city: "Shanghai", countryCode: "CN", iana: "Asia/Shanghai", region: "eastAsia" },
  { id: "shenzhen", city: "Shenzhen", countryCode: "CN", iana: "Asia/Shanghai", region: "eastAsia" },
  { id: "guangzhou", city: "Guangzhou", countryCode: "CN", iana: "Asia/Shanghai", region: "eastAsia" },
  { id: "chengdu", city: "Chengdu", countryCode: "CN", iana: "Asia/Shanghai", region: "eastAsia" },
  { id: "hong-kong", city: "Hong Kong", countryCode: "HK", iana: "Asia/Hong_Kong", region: "eastAsia", keywords: "hkt" },
  { id: "taipei", city: "Taipei", countryCode: "TW", iana: "Asia/Taipei", region: "eastAsia" },
  { id: "macau", city: "Macau", countryCode: "MO", iana: "Asia/Macau", region: "eastAsia" },
  { id: "ulaanbaatar", city: "Ulaanbaatar", countryCode: "MN", iana: "Asia/Ulaanbaatar", region: "eastAsia" },
  { id: "almaty", city: "Almaty", countryCode: "KZ", iana: "Asia/Almaty", region: "eastAsia" },

  // Southeast Asia (12)
  { id: "singapore", city: "Singapore", countryCode: "SG", iana: "Asia/Singapore", region: "southeastAsia", keywords: "sgt" },
  { id: "kuala-lumpur", city: "Kuala Lumpur", countryCode: "MY", iana: "Asia/Kuala_Lumpur", region: "southeastAsia", keywords: "malaysia kl" },
  { id: "jakarta", city: "Jakarta", countryCode: "ID", iana: "Asia/Jakarta", region: "southeastAsia", keywords: "indonesia wib" },
  { id: "surabaya", city: "Surabaya", countryCode: "ID", iana: "Asia/Jakarta", region: "southeastAsia" },
  { id: "bali", city: "Bali (Denpasar)", countryCode: "ID", iana: "Asia/Makassar", region: "southeastAsia", keywords: "wita" },
  { id: "bangkok", city: "Bangkok", countryCode: "TH", iana: "Asia/Bangkok", region: "southeastAsia", keywords: "thailand" },
  { id: "ho-chi-minh", city: "Ho Chi Minh City", countryCode: "VN", iana: "Asia/Ho_Chi_Minh", region: "southeastAsia", keywords: "saigon vietnam" },
  { id: "hanoi", city: "Hanoi", countryCode: "VN", iana: "Asia/Ho_Chi_Minh", region: "southeastAsia" },
  { id: "manila", city: "Manila", countryCode: "PH", iana: "Asia/Manila", region: "southeastAsia", keywords: "philippines" },
  { id: "yangon", city: "Yangon", countryCode: "MM", iana: "Asia/Yangon", region: "southeastAsia", keywords: "myanmar half hour" },
  { id: "phnom-penh", city: "Phnom Penh", countryCode: "KH", iana: "Asia/Phnom_Penh", region: "southeastAsia" },
  { id: "brunei", city: "Bandar Seri Begawan", countryCode: "BN", iana: "Asia/Brunei", region: "southeastAsia" },

  // Oceania (10)
  { id: "sydney", city: "Sydney", countryCode: "AU", iana: "Australia/Sydney", region: "oceania", keywords: "australia aet aedt" },
  { id: "melbourne", city: "Melbourne", countryCode: "AU", iana: "Australia/Melbourne", region: "oceania" },
  { id: "brisbane", city: "Brisbane", countryCode: "AU", iana: "Australia/Brisbane", region: "oceania", keywords: "no dst" },
  { id: "perth", city: "Perth", countryCode: "AU", iana: "Australia/Perth", region: "oceania" },
  { id: "adelaide", city: "Adelaide", countryCode: "AU", iana: "Australia/Adelaide", region: "oceania", keywords: "half hour" },
  { id: "darwin", city: "Darwin", countryCode: "AU", iana: "Australia/Darwin", region: "oceania", keywords: "half hour" },
  { id: "auckland", city: "Auckland", countryCode: "NZ", iana: "Pacific/Auckland", region: "oceania", keywords: "new zealand nzst" },
  { id: "wellington", city: "Wellington", countryCode: "NZ", iana: "Pacific/Auckland", region: "oceania" },
  { id: "fiji", city: "Suva", countryCode: "FJ", iana: "Pacific/Fiji", region: "oceania" },
  { id: "guam", city: "Hagåtña", countryCode: "GU", iana: "Pacific/Guam", region: "oceania" },
];

export type TimezonePairPresetId =
  | "new-york-to-london"
  | "dubai-to-london"
  | "riyadh-to-cairo"
  | "india-to-usa"
  | "tokyo-to-london";

export interface TimezonePairPreset {
  id: TimezonePairPresetId;
  fromCityId: string;
  toCityId: string;
}

export const INDEXABLE_TIMEZONE_PAIR_PRESETS: readonly TimezonePairPreset[] = [
  { id: "new-york-to-london", fromCityId: "new-york", toCityId: "london" },
  { id: "dubai-to-london", fromCityId: "dubai", toCityId: "london" },
  { id: "riyadh-to-cairo", fromCityId: "riyadh", toCityId: "cairo" },
  { id: "india-to-usa", fromCityId: "mumbai", toCityId: "new-york" },
  { id: "tokyo-to-london", fromCityId: "tokyo", toCityId: "london" },
];

export function findCityById(id: string): WorldCity | undefined {
  return WORLD_CITIES.find((c) => c.id === id);
}

export function findCityByIana(iana: string): WorldCity | undefined {
  return WORLD_CITIES.find((c) => c.iana === iana);
}

export function searchCities(query: string, limit = 16): WorldCity[] {
  const q = query.trim().toLowerCase();
  if (!q) return WORLD_CITIES.slice(0, limit);
  const scored: Array<{ city: WorldCity; score: number }> = [];
  for (const c of WORLD_CITIES) {
    const name = c.city.toLowerCase();
    const iana = c.iana.toLowerCase();
    const kw = (c.keywords ?? "").toLowerCase();
    const cc = c.countryCode.toLowerCase();
    if (name === q) scored.push({ city: c, score: 100 });
    else if (name.startsWith(q)) scored.push({ city: c, score: 80 });
    else if (name.includes(q)) scored.push({ city: c, score: 60 });
    else if (kw.includes(q) || iana.includes(q) || cc === q) scored.push({ city: c, score: 40 });
  }
  scored.sort((a, b) => b.score - a.score || a.city.city.localeCompare(b.city.city));
  return scored.slice(0, limit).map((s) => s.city);
}
