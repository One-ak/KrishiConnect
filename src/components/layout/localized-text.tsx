"use client";

import { useLanguage } from "@/components/providers/language-provider";

const labels = {
  dashboard: { en: "Dashboard", hi: "डैशबोर्ड" },
  farmers: { en: "Farmers", hi: "किसान" },
  register: { en: "Register", hi: "पंजीकरण" },
  agents: { en: "Agents", hi: "फील्ड एजेंट" },
  settings: { en: "Settings", hi: "सेटिंग्स" },
  newFarmer: { en: "New farmer", hi: "नया किसान" },
  signOut: { en: "Sign out", hi: "लॉगआउट" },
  rlsSecured: { en: "RLS secured workspace", hi: "RLS सुरक्षित कार्यक्षेत्र" },
  operations: { en: "Farmer operations", hi: "किसान संचालन" },
  adminOverview: { en: "Admin overview", hi: "एडमिन अवलोकन" },
  fieldAgentView: { en: "Field agent view", hi: "फील्ड एजेंट दृश्य" },
  indiaOperations: { en: "India operations", hi: "भारत संचालन" },
  commandCenter: { en: "Operations Command Center", hi: "संचालन कमांड सेंटर" },
  todayField: { en: "Today in the Field", hi: "आज का फील्ड कार्य" },
  dashboardIntro: {
    en: "Monitor farmer registrations, crop distribution, field activity, and sync health from one clean workspace.",
    hi: "एक साफ कार्यक्षेत्र से किसान पंजीकरण, फसल वितरण, फील्ड गतिविधि और सिंक स्थिति देखें।",
  },
  totalFarmers: { en: "Total farmers", hi: "कुल किसान" },
  totalFarmersHelp: { en: "All synced farmer records", hi: "सभी सिंक हुए किसान रिकॉर्ड" },
  villages: { en: "Villages", hi: "गांव" },
  villagesHelp: { en: "Active village coverage", hi: "सक्रिय गांव कवरेज" },
  districts: { en: "Districts", hi: "जिले" },
  districtsHelp: { en: "Districts represented", hi: "कवर किए गए जिले" },
  fieldAgents: { en: "Field agents", hi: "फील्ड एजेंट" },
  fieldAgentsHelp: { en: "Registered collection staff", hi: "पंजीकृत संग्रह टीम" },
  farmersToday: { en: "Farmers added today", hi: "आज जोड़े गए किसान" },
  farmersTodayHelp: { en: "Records captured since midnight", hi: "आधी रात से कैप्चर रिकॉर्ड" },
  totalVisits: { en: "Total visits", hi: "कुल विजिट" },
  totalVisitsHelp: { en: "Assigned village visits", hi: "सौंपे गए गांव विजिट" },
  pendingUploads: { en: "Pending uploads", hi: "लंबित अपलोड" },
  pendingUploadsHelp: { en: "Waiting for network", hi: "नेटवर्क की प्रतीक्षा" },
  offlineSynced: { en: "Offline synced", hi: "ऑफलाइन सिंक" },
  offlineSyncedHelp: { en: "Local forms synced", hi: "स्थानीय फॉर्म सिंक हुए" },
  networkReadiness: { en: "Rural Network Readiness", hi: "ग्रामीण नेटवर्क तैयारी" },
  lowBandwidth: { en: "Designed for low bandwidth collection", hi: "कम इंटरनेट में डेटा संग्रह के लिए बनाया गया" },
  offlineForms: {
    en: "Offline forms are stored locally and queued for automatic sync when the connection returns.",
    hi: "ऑफलाइन फॉर्म स्थानीय रूप से सेव होकर नेटवर्क आने पर अपने आप सिंक कतार में जाते हैं।",
  },
  compressedPhotos: {
    en: "Photos are compressed before upload to reduce mobile data usage.",
    hi: "मोबाइल डेटा बचाने के लिए फोटो अपलोड से पहले कंप्रेस होती हैं।",
  },
  duplicateChecks: {
    en: "Duplicate checks compare phone, Aadhaar last four, and nearby GPS coordinates.",
    hi: "डुप्लिकेट जांच फोन, आधार के अंतिम चार अंक और नजदीकी GPS स्थान से होती है।",
  },
  scaleBadge: { en: "100,000+ record architecture", hi: "100,000+ रिकॉर्ड आर्किटेक्चर" },
  farmerRecords: { en: "Farmer Records", hi: "किसान रिकॉर्ड" },
  farmerRecordsIntro: {
    en: "Filter by state, district, village, crop, irrigation, land profile, problem tag, field agent, or date added. Exports are generated from the filtered result set.",
    hi: "राज्य, जिला, गांव, फसल, सिंचाई, भूमि, समस्या टैग, फील्ड एजेंट या तारीख से फिल्टर करें। एक्सपोर्ट फिल्टर किए गए डेटा से बनते हैं।",
  },
  adminWorkspace: { en: "Admin workspace", hi: "एडमिन कार्यक्षेत्र" },
  agentActivity: { en: "Field Agent Activity", hi: "फील्ड एजेंट गतिविधि" },
  agentActivityIntro: {
    en: "Track assigned regions, visits, uploads, and device sync health for field teams.",
    hi: "फील्ड टीमों के क्षेत्र, विजिट, अपलोड और डिवाइस सिंक स्थिति ट्रैक करें।",
  },
  activeAgents: { en: "Active agents", hi: "सक्रिय एजेंट" },
  activeAgentsHelp: { en: "Active users with agent role", hi: "एजेंट भूमिका वाले सक्रिय यूजर" },
  assignedVillages: { en: "Assigned villages", hi: "सौंपे गए गांव" },
  assignedVillagesHelp: { en: "Villages currently assigned", hi: "वर्तमान में सौंपे गए गांव" },
  weeklyVisits: { en: "Weekly visits", hi: "साप्ताहिक विजिट" },
  weeklyVisitsHelp: { en: "Visits logged this week", hi: "इस सप्ताह दर्ज विजिट" },
  fieldDevices: { en: "Field devices", hi: "फील्ड डिवाइस" },
  fieldDevicesHelp: { en: "Devices seen in audit logs", hi: "ऑडिट लॉग में दिखे डिवाइस" },
  agentPerformance: { en: "Agent Performance", hi: "एजेंट प्रदर्शन" },
  operationalSnapshot: { en: "Operational snapshot by region", hi: "क्षेत्र अनुसार संचालन स्थिति" },
  agent: { en: "Agent", hi: "एजेंट" },
  region: { en: "Region", hi: "क्षेत्र" },
  visits: { en: "Visits", hi: "विजिट" },
  syncState: { en: "Sync state", hi: "सिंक स्थिति" },
};

export type LocalizedLabelId = keyof typeof labels;

export function LocalizedText({ id }: { id: LocalizedLabelId }) {
  const { language } = useLanguage();
  return labels[id][language];
}
