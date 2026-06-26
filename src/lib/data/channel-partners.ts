export type ChannelPartner = {
  city: string;
  distributor: string;
  retailers: string[];
};

export const channelPartners: ChannelPartner[] = [
  {
    city: "Pune",
    distributor: "Sahyadri Agro Distributors",
    retailers: ["Manchar Krishi Kendra", "Junnar Farm Inputs", "Pune Rural Agro Mart"],
  },
  {
    city: "Pune",
    distributor: "Maval Crop Care",
    retailers: ["Chakan Seeds Depot", "Mulshi Farmer Store"],
  },
  {
    city: "Nashik",
    distributor: "Godavari Agri Supply",
    retailers: ["Niphad Agro Center", "Lasalgaon Crop Inputs"],
  },
  {
    city: "Nagpur",
    distributor: "Vidarbha Farm Network",
    retailers: ["Katol Krishi Seva", "Orange City Agro Mart"],
  },
  {
    city: "Ahmednagar",
    distributor: "Pravara Agri Distribution",
    retailers: ["Rahuri Farmer Point", "Nagar Seeds and Fertilizers"],
  },
  {
    city: "Ludhiana",
    distributor: "Punjab Agro Traders",
    retailers: ["Jagraon Kisan Store", "Khanna Farm Inputs"],
  },
  {
    city: "Mandya",
    distributor: "Cauvery Agro Distributors",
    retailers: ["Maddur Farm Center", "Pandavapura Krishi Store"],
  },
  {
    city: "Rajkot",
    distributor: "Saurashtra Crop Supply",
    retailers: ["Gondal Agro Point", "Rajkot Kisan Bazaar"],
  },
  {
    city: "Lucknow",
    distributor: "Awadh Agri Network",
    retailers: ["Mohanlalganj Krishi Kendra", "Lucknow Farm Supply"],
  },
  {
    city: "Varanasi",
    distributor: "Kashi Agro Distribution",
    retailers: ["Pindra Farmer Store", "Varanasi Seeds Depot"],
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function getDistributorsForCity(city: string) {
  const selectedCity = normalize(city);
  if (!selectedCity) return [];

  return channelPartners
    .filter((partner) => normalize(partner.city) === selectedCity)
    .map((partner) => partner.distributor)
    .sort((a, b) => a.localeCompare(b));
}

export function getRetailersForDistributor(city: string, distributor: string) {
  const selectedCity = normalize(city);
  const selectedDistributor = normalize(distributor);
  if (!selectedCity || !selectedDistributor) return [];

  return (
    channelPartners.find(
      (partner) =>
        normalize(partner.city) === selectedCity &&
        normalize(partner.distributor) === selectedDistributor,
    )?.retailers ?? []
  ).sort((a, b) => a.localeCompare(b));
}
