export interface PrayerLocation {
    name: string;
    lat: number;
    lng: number;
    country: string;
}

export const PRAYER_LOCATION_PRESETS: PrayerLocation[] = [
    { name: "Karachi", lat: 24.8607, lng: 67.0011, country: "Pakistan" },
    { name: "Lahore", lat: 31.5204, lng: 74.3587, country: "Pakistan" },
    { name: "Islamabad", lat: 33.6844, lng: 73.0479, country: "Pakistan" },
    { name: "Rawalpindi", lat: 33.5651, lng: 73.0169, country: "Pakistan" },
    { name: "Faisalabad", lat: 31.4504, lng: 73.135, country: "Pakistan" },
    { name: "Multan", lat: 30.1575, lng: 71.5249, country: "Pakistan" },
    { name: "Peshawar", lat: 34.0151, lng: 71.5249, country: "Pakistan" },
    { name: "Quetta", lat: 30.1798, lng: 66.975, country: "Pakistan" },
    { name: "Makkah", lat: 21.3891, lng: 39.8579, country: "Saudi Arabia" },
    { name: "Madinah", lat: 24.5247, lng: 39.5692, country: "Saudi Arabia" },
    { name: "Riyadh", lat: 24.7136, lng: 46.6753, country: "Saudi Arabia" },
    { name: "Dubai", lat: 25.2048, lng: 55.2708, country: "United Arab Emirates" },
    { name: "Doha", lat: 25.2854, lng: 51.531, country: "Qatar" },
    { name: "Cairo", lat: 30.0444, lng: 31.2357, country: "Egypt" },
    { name: "Istanbul", lat: 41.0082, lng: 28.9784, country: "Türkiye" },
    { name: "Dhaka", lat: 23.8103, lng: 90.4125, country: "Bangladesh" },
    { name: "Jakarta", lat: -6.2088, lng: 106.8456, country: "Indonesia" },
    { name: "Kuala Lumpur", lat: 3.139, lng: 101.6869, country: "Malaysia" },
    { name: "London", lat: 51.5074, lng: -0.1278, country: "United Kingdom" },
    { name: "Birmingham", lat: 52.4862, lng: -1.8904, country: "United Kingdom" },
    { name: "Paris", lat: 48.8566, lng: 2.3522, country: "France" },
    { name: "New York", lat: 40.7128, lng: -74.006, country: "United States" },
    { name: "Chicago", lat: 41.8781, lng: -87.6298, country: "United States" },
    { name: "Toronto", lat: 43.6532, lng: -79.3832, country: "Canada" },
    { name: "Johannesburg", lat: -26.2041, lng: 28.0473, country: "South Africa" },
    { name: "Sydney", lat: -33.8688, lng: 151.2093, country: "Australia" },
];

export const PRAYER_LOCATION_BY_NAME = Object.fromEntries(
    PRAYER_LOCATION_PRESETS.map((location) => [location.name, location]),
) as Record<string, PrayerLocation>;
