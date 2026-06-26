export type Language = "en" | "hi";

export type LocationRecord = {
  state: string;
  stateHi: string;
  district: string;
  tehsil: string;
  village: string;
  pincode: string;
};

export const stateHindiNames: Record<string, string> = {
  "Andaman and Nicobar Islands": "अंडमान और निकोबार द्वीपसमूह",
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  Assam: "असम",
  Bihar: "बिहार",
  Chandigarh: "चंडीगढ़",
  Chhattisgarh: "छत्तीसगढ़",
  "Dadra and Nagar Haveli and Daman and Diu": "दादरा और नगर हवेली और दमन और दीव",
  Delhi: "दिल्ली",
  Goa: "गोवा",
  Gujarat: "गुजरात",
  Haryana: "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jammu and Kashmir": "जम्मू और कश्मीर",
  Jharkhand: "झारखंड",
  Karnataka: "कर्नाटक",
  Kerala: "केरल",
  Ladakh: "लद्दाख",
  Lakshadweep: "लक्षद्वीप",
  "Madhya Pradesh": "मध्य प्रदेश",
  Maharashtra: "महाराष्ट्र",
  Manipur: "मणिपुर",
  Meghalaya: "मेघालय",
  Mizoram: "मिजोरम",
  Nagaland: "नागालैंड",
  Odisha: "ओडिशा",
  Puducherry: "पुदुच्चेरी",
  Punjab: "पंजाब",
  Rajasthan: "राजस्थान",
  Sikkim: "सिक्किम",
  "Tamil Nadu": "तमिलनाडु",
  Telangana: "तेलंगाना",
  Tripura: "त्रिपुरा",
  "Uttar Pradesh": "उत्तर प्रदेश",
  Uttarakhand: "उत्तराखंड",
  "West Bengal": "पश्चिम बंगाल",
};

export const indiaStates = Object.keys(stateHindiNames);

export const indiaLocationRecords: LocationRecord[] = [
  { state: "Andhra Pradesh", stateHi: "आंध्र प्रदेश", district: "Anantapur", tehsil: "Anantapur", village: "Rachanapalli", pincode: "515001" },
  { state: "Andhra Pradesh", stateHi: "आंध्र प्रदेश", district: "Guntur", tehsil: "Guntur", village: "Nallapadu", pincode: "522005" },
  { state: "Andhra Pradesh", stateHi: "आंध्र प्रदेश", district: "Visakhapatnam", tehsil: "Visakhapatnam Rural", village: "Madhurawada", pincode: "530048" },
  { state: "Arunachal Pradesh", stateHi: "अरुणाचल प्रदेश", district: "Itanagar Capital", tehsil: "Itanagar", village: "Naharlagun", pincode: "791110" },
  { state: "Arunachal Pradesh", stateHi: "अरुणाचल प्रदेश", district: "Tawang", tehsil: "Tawang", village: "Jang", pincode: "790105" },
  { state: "Assam", stateHi: "असम", district: "Kamrup Metropolitan", tehsil: "Guwahati", village: "Sonapur", pincode: "782402" },
  { state: "Assam", stateHi: "असम", district: "Dibrugarh", tehsil: "Dibrugarh West", village: "Lahowal", pincode: "786010" },
  { state: "Assam", stateHi: "असम", district: "Jorhat", tehsil: "Jorhat West", village: "Teok", pincode: "785112" },
  { state: "Bihar", stateHi: "बिहार", district: "Patna", tehsil: "Patna Sadar", village: "Phulwari Sharif", pincode: "801505" },
  { state: "Bihar", stateHi: "बिहार", district: "Gaya", tehsil: "Gaya Town", village: "Manpur", pincode: "823003" },
  { state: "Bihar", stateHi: "बिहार", district: "Muzaffarpur", tehsil: "Musahari", village: "Kanti", pincode: "843109" },
  { state: "Chhattisgarh", stateHi: "छत्तीसगढ़", district: "Raipur", tehsil: "Raipur", village: "Abhanpur", pincode: "493661" },
  { state: "Chhattisgarh", stateHi: "छत्तीसगढ़", district: "Bilaspur", tehsil: "Bilaspur", village: "Takhatpur", pincode: "495330" },
  { state: "Chhattisgarh", stateHi: "छत्तीसगढ़", district: "Durg", tehsil: "Durg", village: "Patan", pincode: "491111" },
  { state: "Goa", stateHi: "गोवा", district: "North Goa", tehsil: "Bardez", village: "Mapusa", pincode: "403507" },
  { state: "Goa", stateHi: "गोवा", district: "South Goa", tehsil: "Salcete", village: "Margao", pincode: "403601" },
  { state: "Gujarat", stateHi: "गुजरात", district: "Ahmedabad", tehsil: "Daskroi", village: "Bopal", pincode: "380058" },
  { state: "Gujarat", stateHi: "गुजरात", district: "Rajkot", tehsil: "Gondal", village: "Gondal", pincode: "360311" },
  { state: "Gujarat", stateHi: "गुजरात", district: "Surat", tehsil: "Olpad", village: "Olpad", pincode: "394540" },
  { state: "Gujarat", stateHi: "गुजरात", district: "Anand", tehsil: "Petlad", village: "Petlad", pincode: "388450" },
  { state: "Haryana", stateHi: "हरियाणा", district: "Gurugram", tehsil: "Pataudi", village: "Pataudi", pincode: "122503" },
  { state: "Haryana", stateHi: "हरियाणा", district: "Hisar", tehsil: "Hisar", village: "Adampur", pincode: "125052" },
  { state: "Haryana", stateHi: "हरियाणा", district: "Karnal", tehsil: "Karnal", village: "Nilokheri", pincode: "132117" },
  { state: "Himachal Pradesh", stateHi: "हिमाचल प्रदेश", district: "Shimla", tehsil: "Shimla Rural", village: "Mashobra", pincode: "171007" },
  { state: "Himachal Pradesh", stateHi: "हिमाचल प्रदेश", district: "Kangra", tehsil: "Dharamshala", village: "Yol Camp", pincode: "176052" },
  { state: "Himachal Pradesh", stateHi: "हिमाचल प्रदेश", district: "Mandi", tehsil: "Sundarnagar", village: "Sundarnagar", pincode: "175019" },
  { state: "Jharkhand", stateHi: "झारखंड", district: "Ranchi", tehsil: "Ranchi", village: "Ormanjhi", pincode: "835219" },
  { state: "Jharkhand", stateHi: "झारखंड", district: "Dhanbad", tehsil: "Dhanbad", village: "Govindpur", pincode: "828109" },
  { state: "Jharkhand", stateHi: "झारखंड", district: "East Singhbhum", tehsil: "Jamshedpur", village: "Potka", pincode: "831002" },
  { state: "Karnataka", stateHi: "कर्नाटक", district: "Bengaluru Rural", tehsil: "Devanahalli", village: "Vijayapura", pincode: "562135" },
  { state: "Karnataka", stateHi: "कर्नाटक", district: "Mandya", tehsil: "Maddur", village: "Maddur", pincode: "571428" },
  { state: "Karnataka", stateHi: "कर्नाटक", district: "Belagavi", tehsil: "Athani", village: "Athani", pincode: "591304" },
  { state: "Karnataka", stateHi: "कर्नाटक", district: "Mysuru", tehsil: "Nanjangud", village: "Nanjangud", pincode: "571301" },
  { state: "Kerala", stateHi: "केरल", district: "Thiruvananthapuram", tehsil: "Neyyattinkara", village: "Balaramapuram", pincode: "695501" },
  { state: "Kerala", stateHi: "केरल", district: "Ernakulam", tehsil: "Aluva", village: "Angamaly", pincode: "683572" },
  { state: "Kerala", stateHi: "केरल", district: "Kozhikode", tehsil: "Kozhikode", village: "Feroke", pincode: "673631" },
  { state: "Madhya Pradesh", stateHi: "मध्य प्रदेश", district: "Bhopal", tehsil: "Huzur", village: "Berasia", pincode: "463106" },
  { state: "Madhya Pradesh", stateHi: "मध्य प्रदेश", district: "Indore", tehsil: "Mhow", village: "Mhow", pincode: "453441" },
  { state: "Madhya Pradesh", stateHi: "मध्य प्रदेश", district: "Jabalpur", tehsil: "Patan", village: "Patan", pincode: "483113" },
  { state: "Madhya Pradesh", stateHi: "मध्य प्रदेश", district: "Ujjain", tehsil: "Tarana", village: "Tarana", pincode: "456665" },
  { state: "Maharashtra", stateHi: "महाराष्ट्र", district: "Pune", tehsil: "Junnar", village: "Manchar", pincode: "410503" },
  { state: "Maharashtra", stateHi: "महाराष्ट्र", district: "Nashik", tehsil: "Niphad", village: "Niphad", pincode: "422303" },
  { state: "Maharashtra", stateHi: "महाराष्ट्र", district: "Nagpur", tehsil: "Katol", village: "Katol", pincode: "441302" },
  { state: "Maharashtra", stateHi: "महाराष्ट्र", district: "Ahmednagar", tehsil: "Rahuri", village: "Rahuri", pincode: "413705" },
  { state: "Manipur", stateHi: "मणिपुर", district: "Imphal West", tehsil: "Lamphelpat", village: "Lamsang", pincode: "795146" },
  { state: "Manipur", stateHi: "मणिपुर", district: "Bishnupur", tehsil: "Bishnupur", village: "Moirang", pincode: "795133" },
  { state: "Meghalaya", stateHi: "मेघालय", district: "East Khasi Hills", tehsil: "Shillong", village: "Mawlai", pincode: "793017" },
  { state: "Meghalaya", stateHi: "मेघालय", district: "West Garo Hills", tehsil: "Tura", village: "Rongram", pincode: "794002" },
  { state: "Mizoram", stateHi: "मिजोरम", district: "Aizawl", tehsil: "Aizawl", village: "Sairang", pincode: "796410" },
  { state: "Mizoram", stateHi: "मिजोरम", district: "Lunglei", tehsil: "Lunglei", village: "Hnahthial", pincode: "796571" },
  { state: "Nagaland", stateHi: "नागालैंड", district: "Kohima", tehsil: "Kohima Sadar", village: "Jakhama", pincode: "797005" },
  { state: "Nagaland", stateHi: "नागालैंड", district: "Dimapur", tehsil: "Dimapur Sadar", village: "Chumukedima", pincode: "797103" },
  { state: "Odisha", stateHi: "ओडिशा", district: "Khordha", tehsil: "Bhubaneswar", village: "Jatni", pincode: "752050" },
  { state: "Odisha", stateHi: "ओडिशा", district: "Cuttack", tehsil: "Cuttack Sadar", village: "Niali", pincode: "754004" },
  { state: "Odisha", stateHi: "ओडिशा", district: "Ganjam", tehsil: "Berhampur", village: "Chatrapur", pincode: "761020" },
  { state: "Punjab", stateHi: "पंजाब", district: "Ludhiana", tehsil: "Jagraon", village: "Jagraon", pincode: "142026" },
  { state: "Punjab", stateHi: "पंजाब", district: "Amritsar", tehsil: "Ajnala", village: "Ajnala", pincode: "143102" },
  { state: "Punjab", stateHi: "पंजाब", district: "Bathinda", tehsil: "Talwandi Sabo", village: "Talwandi Sabo", pincode: "151302" },
  { state: "Rajasthan", stateHi: "राजस्थान", district: "Jaipur", tehsil: "Sanganer", village: "Sanganer", pincode: "302029" },
  { state: "Rajasthan", stateHi: "राजस्थान", district: "Jodhpur", tehsil: "Luni", village: "Luni", pincode: "342802" },
  { state: "Rajasthan", stateHi: "राजस्थान", district: "Udaipur", tehsil: "Girwa", village: "Badgaon", pincode: "313011" },
  { state: "Rajasthan", stateHi: "राजस्थान", district: "Kota", tehsil: "Ladpura", village: "Ladpura", pincode: "324001" },
  { state: "Sikkim", stateHi: "सिक्किम", district: "Gangtok", tehsil: "Gangtok", village: "Ranka", pincode: "737135" },
  { state: "Sikkim", stateHi: "सिक्किम", district: "Namchi", tehsil: "Namchi", village: "Ravangla", pincode: "737139" },
  { state: "Tamil Nadu", stateHi: "तमिलनाडु", district: "Chennai", tehsil: "Madhavaram", village: "Madhavaram", pincode: "600060" },
  { state: "Tamil Nadu", stateHi: "तमिलनाडु", district: "Coimbatore", tehsil: "Pollachi", village: "Pollachi", pincode: "642001" },
  { state: "Tamil Nadu", stateHi: "तमिलनाडु", district: "Madurai", tehsil: "Melur", village: "Melur", pincode: "625106" },
  { state: "Tamil Nadu", stateHi: "तमिलनाडु", district: "Thanjavur", tehsil: "Kumbakonam", village: "Kumbakonam", pincode: "612001" },
  { state: "Telangana", stateHi: "तेलंगाना", district: "Hyderabad", tehsil: "Secunderabad", village: "Bowenpally", pincode: "500011" },
  { state: "Telangana", stateHi: "तेलंगाना", district: "Nizamabad", tehsil: "Armur", village: "Armur", pincode: "503224" },
  { state: "Telangana", stateHi: "तेलंगाना", district: "Warangal", tehsil: "Narsampet", village: "Narsampet", pincode: "506132" },
  { state: "Telangana", stateHi: "तेलंगाना", district: "Karimnagar", tehsil: "Huzurabad", village: "Huzurabad", pincode: "505468" },
  { state: "Tripura", stateHi: "त्रिपुरा", district: "West Tripura", tehsil: "Agartala", village: "Mohanpur", pincode: "799211" },
  { state: "Tripura", stateHi: "त्रिपुरा", district: "Gomati", tehsil: "Udaipur", village: "Kakraban", pincode: "799105" },
  { state: "Uttar Pradesh", stateHi: "उत्तर प्रदेश", district: "Lucknow", tehsil: "Mohanlalganj", village: "Mohanlalganj", pincode: "226301" },
  { state: "Uttar Pradesh", stateHi: "उत्तर प्रदेश", district: "Varanasi", tehsil: "Pindra", village: "Pindra", pincode: "221206" },
  { state: "Uttar Pradesh", stateHi: "उत्तर प्रदेश", district: "Meerut", tehsil: "Mawana", village: "Mawana", pincode: "250401" },
  { state: "Uttar Pradesh", stateHi: "उत्तर प्रदेश", district: "Gorakhpur", tehsil: "Sahjanwa", village: "Sahjanwa", pincode: "273209" },
  { state: "Uttar Pradesh", stateHi: "उत्तर प्रदेश", district: "Kanpur Nagar", tehsil: "Bilhaur", village: "Bilhaur", pincode: "209202" },
  { state: "Uttarakhand", stateHi: "उत्तराखंड", district: "Dehradun", tehsil: "Vikasnagar", village: "Vikasnagar", pincode: "248198" },
  { state: "Uttarakhand", stateHi: "उत्तराखंड", district: "Haridwar", tehsil: "Roorkee", village: "Roorkee", pincode: "247667" },
  { state: "Uttarakhand", stateHi: "उत्तराखंड", district: "Nainital", tehsil: "Haldwani", village: "Haldwani", pincode: "263139" },
  { state: "West Bengal", stateHi: "पश्चिम बंगाल", district: "Kolkata", tehsil: "Kolkata", village: "Alipore", pincode: "700027" },
  { state: "West Bengal", stateHi: "पश्चिम बंगाल", district: "Nadia", tehsil: "Krishnanagar", village: "Krishnanagar", pincode: "741101" },
  { state: "West Bengal", stateHi: "पश्चिम बंगाल", district: "Hooghly", tehsil: "Chinsurah", village: "Chinsurah", pincode: "712101" },
  { state: "West Bengal", stateHi: "पश्चिम बंगाल", district: "Darjeeling", tehsil: "Darjeeling", village: "Kurseong", pincode: "734203" },
  { state: "Andaman and Nicobar Islands", stateHi: "अंडमान और निकोबार द्वीपसमूह", district: "South Andaman", tehsil: "Port Blair", village: "Garacharma", pincode: "744105" },
  { state: "Chandigarh", stateHi: "चंडीगढ़", district: "Chandigarh", tehsil: "Chandigarh", village: "Manimajra", pincode: "160101" },
  { state: "Dadra and Nagar Haveli and Daman and Diu", stateHi: "दादरा और नगर हवेली और दमन और दीव", district: "Daman", tehsil: "Daman", village: "Nani Daman", pincode: "396210" },
  { state: "Dadra and Nagar Haveli and Daman and Diu", stateHi: "दादरा और नगर हवेली और दमन और दीव", district: "Dadra and Nagar Haveli", tehsil: "Silvassa", village: "Silvassa", pincode: "396230" },
  { state: "Delhi", stateHi: "दिल्ली", district: "New Delhi", tehsil: "Chanakyapuri", village: "Chanakyapuri", pincode: "110021" },
  { state: "Delhi", stateHi: "दिल्ली", district: "North West Delhi", tehsil: "Narela", village: "Narela", pincode: "110040" },
  { state: "Jammu and Kashmir", stateHi: "जम्मू और कश्मीर", district: "Srinagar", tehsil: "Srinagar", village: "Ganderbal", pincode: "191201" },
  { state: "Jammu and Kashmir", stateHi: "जम्मू और कश्मीर", district: "Jammu", tehsil: "Jammu", village: "Bishnah", pincode: "181132" },
  { state: "Ladakh", stateHi: "लद्दाख", district: "Leh", tehsil: "Leh", village: "Choglamsar", pincode: "194104" },
  { state: "Ladakh", stateHi: "लद्दाख", district: "Kargil", tehsil: "Kargil", village: "Drass", pincode: "194102" },
  { state: "Lakshadweep", stateHi: "लक्षद्वीप", district: "Lakshadweep", tehsil: "Kavaratti", village: "Kavaratti", pincode: "682555" },
  { state: "Puducherry", stateHi: "पुदुच्चेरी", district: "Puducherry", tehsil: "Puducherry", village: "Villianur", pincode: "605110" },
  { state: "Puducherry", stateHi: "पुदुच्चेरी", district: "Karaikal", tehsil: "Karaikal", village: "Nedungadu", pincode: "609603" },
];

function uniqueSorted(values: string[]) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

export function mergeLocationRecords(records: LocationRecord[]) {
  const merged = new Map<string, LocationRecord>();

  for (const record of [...indiaLocationRecords, ...records]) {
    const key = [
      record.state,
      record.district,
      record.tehsil,
      record.village,
      record.pincode,
    ].join("|");
    merged.set(key, record);
  }

  return Array.from(merged.values()).sort((a, b) =>
    [a.state, a.district, a.tehsil, a.village].join("|").localeCompare(
      [b.state, b.district, b.tehsil, b.village].join("|"),
    ),
  );
}

export function getStateOptions(records: LocationRecord[] = indiaLocationRecords) {
  return uniqueSorted([...indiaStates, ...records.map((record) => record.state)]);
}

export function getDistrictOptions(records: LocationRecord[], state: string) {
  return uniqueSorted(records.filter((record) => record.state === state).map((record) => record.district));
}

export function getTehsilOptions(records: LocationRecord[], state: string, district: string) {
  return uniqueSorted(
    records
      .filter((record) => record.state === state && record.district === district)
      .map((record) => record.tehsil),
  );
}

export function getVillageOptions(
  records: LocationRecord[],
  state: string,
  district: string,
  tehsil: string,
) {
  return uniqueSorted(
    records
      .filter(
        (record) =>
          record.state === state && record.district === district && record.tehsil === tehsil,
      )
      .map((record) => record.village),
  );
}

export function getPincodeForVillage(
  records: LocationRecord[],
  state: string,
  district: string,
  tehsil: string,
  village: string,
) {
  return (
    records.find(
      (record) =>
        record.state === state &&
        record.district === district &&
        record.tehsil === tehsil &&
        record.village === village,
    )?.pincode ?? ""
  );
}

export function formatStateName(state: string, language: Language) {
  if (language === "hi") {
    return `${stateHindiNames[state] ?? state} / ${state}`;
  }
  return state;
}
