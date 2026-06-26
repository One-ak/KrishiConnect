"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Crosshair,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ImageUploadField } from "@/components/farmers/image-upload-field";
import { MapPreview } from "@/components/farmers/map-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/components/providers/language-provider";
import { useOnlineStatus } from "@/hooks/use-online-status";
import {
  getDistributorsForCity,
  getRetailersForDistributor,
} from "@/lib/data/channel-partners";
import {
  cropOptions,
  educationLevels,
  fertilizerTypes,
  irrigationTypes,
  machineryOptions,
  problemTags,
  seedTypes,
  toolsUsed,
  waterSources,
} from "@/lib/data/options";
import {
  formatStateName,
  getDistrictOptions,
  getPincodeForVillage,
  getStateOptions,
  getTehsilOptions,
  getVillageOptions,
  indiaLocationRecords,
  type LocationRecord,
} from "@/lib/data/india-locations";
import {
  fetchExternalDistricts,
  fetchExternalStates,
  fetchExternalTehsils,
  fetchExternalVillages,
  locationKey,
  type LocationLookupOption,
  type VillageLookupOption,
} from "@/lib/data/location-lookups";
import { isSupabaseConfigured } from "@/lib/env";
import { getSubmitErrorMessage, submitFarmer } from "@/lib/farmer-submit";
import {
  clearDraft,
  enqueueSubmission,
  loadDraft,
  saveDraft,
} from "@/lib/offline/queue";
import { createClient } from "@/lib/supabase/client";
import {
  defaultFarmerValues,
  farmerFormSchema,
  type FarmerFormValues,
} from "@/lib/validations/farmer";

const formCopy = {
  en: {
    title: "Farmer Registration",
    step: "Step",
    of: "of",
    online: "Online",
    offline: "Offline",
    draft: "Draft auto-saved",
    fixFields:
      "Please complete the highlighted essential fields before submitting.",
    gpsCaptured: "GPS location captured",
    gpsUnavailable: "GPS is not available on this device.",
    gpsFailed: "Unable to capture location. Check browser permission.",
    submitError: "Could not save farmer record",
    imageHelp:
      "Images are compressed locally before upload. In offline mode, compressed images stay in the pending sync queue.",
    steps: [
      "Channel",
      "Personal",
      "Address",
      "Agriculture",
      "Infrastructure",
      "Problems",
      "Financial",
      "GPS",
      "Files",
    ],
    labels: {
      city: "City / District",
      distributor: "Select Distributor",
      newDistributor: "New Distributor",
      retailer: "Select Retailer",
      newRetailer: "New Retailer",
      fullName: "Full Name",
      age: "Age",
      gender: "Gender",
      phone: "Phone Number",
      alternatePhone: "Alternate Phone Number",
      aadhaar: "Aadhaar Number",
      familyMembers: "Family Members Count",
      education: "Education Level",
      state: "State",
      district: "District",
      tehsil: "Tehsil",
      newTehsil: "New Tehsil",
      village: "Village",
      newVillage: "New Village",
      pincode: "Pincode",
      fullAddress: "Full Address",
      landOwned: "Total Land Owned",
      landUnit: "Land Unit",
      landType: "Owned or Leased",
      mainCrops: "Main Crops",
      secondaryCrops: "Secondary Crops",
      seasonalCrops: "Seasonal Crops",
      production: "Annual Production Estimate",
      irrigation: "Irrigation Type",
      waterSource: "Water Source",
      tractor: "Tractor Available",
      fertilizer: "Fertilizer Type",
      seed: "Seed Type",
      tools: "Tools Used",
      machinery: "Machinery Owned",
      problemTags: "Problem Tags",
      customProblem: "Custom Problem",
      bank: "Bank Account Available",
      kcc: "KCC Loan",
      insurance: "Insurance",
      schemes: "Government Scheme Usage",
      latitude: "Latitude",
      longitude: "Longitude",
    },
    select: {
      gender: "Select gender",
      education: "Select education",
      state: "Select state",
      city: "Select city",
      distributor: "Select distributor",
      retailer: "Select retailer",
      addDistributor: "Add new distributor",
      addRetailer: "Add new retailer",
      district: "Select district",
      tehsil: "Select tehsil",
      addTehsil: "Add new tehsil",
      village: "Select village",
      addVillage: "Add new village",
      irrigation: "Select irrigation",
      water: "Select source",
      fertilizer: "Select fertilizer",
      seed: "Select seed type",
    },
    buttons: {
      back: "Back",
      saveOffline: "Save offline",
      next: "Next",
      submit: "Submit record",
      uploading: "Uploading...",
      captureGps: "Capture GPS",
    },
  },
  hi: {
    title: "किसान पंजीकरण",
    step: "चरण",
    of: "में से",
    online: "ऑनलाइन",
    offline: "ऑफलाइन",
    draft: "ड्राफ्ट अपने आप सेव हुआ",
    fixFields: "जमा करने से पहले चिह्नित जरूरी फील्ड भरें।",
    gpsCaptured: "GPS लोकेशन कैप्चर हो गई",
    gpsUnavailable: "इस डिवाइस पर GPS उपलब्ध नहीं है।",
    gpsFailed: "लोकेशन कैप्चर नहीं हो सकी। ब्राउजर अनुमति जांचें।",
    submitError: "किसान रिकॉर्ड सेव नहीं हो सका",
    imageHelp:
      "अपलोड से पहले फोटो मोबाइल पर ही कंप्रेस होती हैं। ऑफलाइन मोड में फोटो सिंक कतार में रहती हैं।",
    steps: [
      "चैनल",
      "व्यक्तिगत",
      "पता",
      "कृषि",
      "सुविधाएं",
      "समस्याएं",
      "वित्तीय",
      "GPS",
      "फाइलें",
    ],
    labels: {
      city: "शहर / जिला",
      distributor: "डिस्ट्रिब्यूटर चुनें",
      newDistributor: "नया डिस्ट्रिब्यूटर",
      retailer: "रिटेलर चुनें",
      newRetailer: "नया रिटेलर",
      fullName: "पूरा नाम",
      age: "उम्र",
      gender: "लिंग",
      phone: "फोन नंबर",
      alternatePhone: "वैकल्पिक फोन नंबर",
      aadhaar: "आधार नंबर",
      familyMembers: "परिवार सदस्यों की संख्या",
      education: "शिक्षा स्तर",
      state: "राज्य",
      district: "जिला",
      tehsil: "तहसील",
      newTehsil: "नई तहसील",
      village: "गांव",
      newVillage: "नया गांव",
      pincode: "पिनकोड",
      fullAddress: "पूरा पता",
      landOwned: "कुल भूमि",
      landUnit: "भूमि इकाई",
      landType: "स्वामित्व या लीज",
      mainCrops: "मुख्य फसलें",
      secondaryCrops: "द्वितीय फसलें",
      seasonalCrops: "मौसमी फसलें",
      production: "वार्षिक उत्पादन अनुमान",
      irrigation: "सिंचाई प्रकार",
      waterSource: "जल स्रोत",
      tractor: "ट्रैक्टर उपलब्ध",
      fertilizer: "उर्वरक प्रकार",
      seed: "बीज प्रकार",
      tools: "उपयोग किए गए औजार",
      machinery: "स्वामित्व वाली मशीनरी",
      problemTags: "समस्या टैग",
      customProblem: "अन्य समस्या",
      bank: "बैंक खाता उपलब्ध",
      kcc: "KCC ऋण",
      insurance: "बीमा",
      schemes: "सरकारी योजना उपयोग",
      latitude: "अक्षांश",
      longitude: "देशांतर",
    },
    select: {
      gender: "लिंग चुनें",
      education: "शिक्षा चुनें",
      state: "राज्य चुनें",
      city: "शहर चुनें",
      distributor: "डिस्ट्रिब्यूटर चुनें",
      retailer: "रिटेलर चुनें",
      addDistributor: "नया डिस्ट्रिब्यूटर जोड़ें",
      addRetailer: "नया रिटेलर जोड़ें",
      district: "जिला चुनें",
      tehsil: "तहसील चुनें",
      addTehsil: "नई तहसील जोड़ें",
      village: "गांव चुनें",
      addVillage: "नया गांव जोड़ें",
      irrigation: "सिंचाई चुनें",
      water: "स्रोत चुनें",
      fertilizer: "उर्वरक चुनें",
      seed: "बीज प्रकार चुनें",
    },
    buttons: {
      back: "पीछे",
      saveOffline: "ऑफलाइन सेव करें",
      next: "आगे",
      submit: "रिकॉर्ड जमा करें",
      uploading: "अपलोड हो रहा है...",
      captureGps: "GPS कैप्चर करें",
    },
  },
};

function ToggleGrid({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option) => {
        const active = value.includes(option);
        return (
          <button
            key={option}
            className={`flex min-h-10 items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition ${
              active
                ? "border-primary bg-primary/10 text-primary"
                : "bg-background/70 text-muted-foreground hover:bg-muted"
            }`}
            type="button"
            onClick={() =>
              onChange(
                active
                  ? value.filter((item) => item !== option)
                  : [...value, option],
              )
            }
          >
            <span>{option}</span>
            {active ? <Check className="size-4" /> : null}
          </button>
        );
      })}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

function uniqueLocationNames(values: string[]) {
  const names = new Map<string, string>();
  values.forEach((value) => {
    const trimmed = value.trim();
    if (trimmed) names.set(locationKey(trimmed), trimmed);
  });

  return Array.from(names.values()).sort((first, second) =>
    first.localeCompare(second, "en-IN"),
  );
}

function optionIdByName(options: LocationLookupOption[], name: string) {
  return options.find(
    (option) => locationKey(option.name) === locationKey(name),
  )?.id;
}

export function FarmerRegistrationForm() {
  const router = useRouter();
  const online = useOnlineStatus();
  const { language } = useLanguage();
  const copy = formCopy[language];
  const [step, setStep] = useState(0);
  const locationRecords = useMemo<LocationRecord[]>(
    () => indiaLocationRecords,
    [],
  );
  const [remoteStates, setRemoteStates] = useState<LocationLookupOption[]>([]);
  const [remoteDistricts, setRemoteDistricts] = useState<
    LocationLookupOption[]
  >([]);
  const [remoteTehsils, setRemoteTehsils] = useState<LocationLookupOption[]>(
    [],
  );
  const [remoteVillages, setRemoteVillages] = useState<VillageLookupOption[]>(
    [],
  );
  const [submitting, setSubmitting] = useState(false);
  const [isAddingDistributor, setIsAddingDistributor] = useState(false);
  const [isAddingRetailer, setIsAddingRetailer] = useState(false);
  const [isAddingTehsil, setIsAddingTehsil] = useState(false);
  const [isAddingVillage, setIsAddingVillage] = useState(false);
  const hasSupabase = isSupabaseConfigured();

  const form = useForm<FarmerFormValues>({
    resolver: zodResolver(farmerFormSchema),
    defaultValues: defaultFarmerValues,
    mode: "onBlur",
  });

  const {
    formState: { errors },
    getValues,
    register,
    reset,
    setValue,
    trigger,
    watch,
  } = form;

  const stateField = register("state");
  const districtField = register("district");
  const tehsilField = register("tehsil");
  const villageField = register("village");

  const selectedState = watch("state");
  const selectedDistrict = watch("district");
  const selectedTehsil = watch("tehsil");
  const selectedVillage = watch("village");
  const selectedDistributor = watch("distributor_name");
  const selectedRetailer = watch("retailer_name");
  const latitude = watch("latitude");
  const longitude = watch("longitude");
  const files = watch("files");

  const states = useMemo(() => {
    return uniqueLocationNames([
      ...getStateOptions(locationRecords),
      ...remoteStates.map((item) => item.name),
    ]);
  }, [locationRecords, remoteStates]);

  const districts = useMemo(() => {
    if (!selectedState) return [];

    return uniqueLocationNames([
      ...remoteDistricts.map((item) => item.name),
      ...getDistrictOptions(locationRecords, selectedState),
    ]);
  }, [locationRecords, remoteDistricts, selectedState]);

  const distributors = useMemo(() => {
    return selectedDistrict ? getDistributorsForCity(selectedDistrict) : [];
  }, [selectedDistrict]);

  const retailers = useMemo(() => {
    return selectedDistrict && selectedDistributor
      ? getRetailersForDistributor(selectedDistrict, selectedDistributor)
      : [];
  }, [selectedDistrict, selectedDistributor]);

  const tehsils = useMemo(() => {
    if (!selectedState || !selectedDistrict) return [];

    return uniqueLocationNames([
      ...remoteTehsils.map((item) => item.name),
      ...getTehsilOptions(locationRecords, selectedState, selectedDistrict),
    ]);
  }, [locationRecords, remoteTehsils, selectedDistrict, selectedState]);

  const villages = useMemo(() => {
    if (!selectedState || !selectedDistrict || !selectedTehsil) return [];

    return uniqueLocationNames([
      ...remoteVillages.map((item) => item.name),
      ...getVillageOptions(
        locationRecords,
        selectedState,
        selectedDistrict,
        selectedTehsil,
      ),
    ]);
  }, [
    locationRecords,
    remoteVillages,
    selectedDistrict,
    selectedState,
    selectedTehsil,
  ]);

  function lookupPincode(village: string) {
    const remoteMatch = remoteVillages.find(
      (item) => locationKey(item.name) === locationKey(village),
    );

    return (
      remoteMatch?.pincode ||
      getPincodeForVillage(
        locationRecords,
        selectedState,
        selectedDistrict,
        selectedTehsil,
        village,
      )
    );
  }

  function handleStateValue(value: string) {
    setValue("state", value, {
      shouldValidate: true,
    });
    setValue("district", "");
    setValue("distributor_name", "");
    setValue("retailer_name", "");
    setValue("tehsil", "");
    setValue("village", "");
    setValue("pincode", "");
    setRemoteDistricts([]);
    setRemoteTehsils([]);
    setRemoteVillages([]);
    setIsAddingDistributor(false);
    setIsAddingRetailer(false);
    setIsAddingTehsil(false);
    setIsAddingVillage(false);
  }

  function handleDistrictValue(value: string) {
    setValue("district", value, {
      shouldValidate: true,
    });
    setValue("distributor_name", "");
    setValue("retailer_name", "");
    setValue("tehsil", "");
    setValue("village", "");
    setValue("pincode", "");
    setRemoteTehsils([]);
    setRemoteVillages([]);
    setIsAddingDistributor(false);
    setIsAddingRetailer(false);
    setIsAddingTehsil(false);
    setIsAddingVillage(false);
  }

  function handleTehsilValue(value: string) {
    setValue("tehsil", value, {
      shouldValidate: true,
    });
    setValue("village", "");
    setValue("pincode", "");
    setRemoteVillages([]);
    setIsAddingVillage(false);
  }

  function handleCustomTehsilValue(value: string) {
    setValue("tehsil", value, {
      shouldValidate: true,
    });
    setRemoteVillages([]);
  }

  function handleVillageValue(village: string) {
    setValue("village", village, { shouldValidate: true });
    const pincode = lookupPincode(village);
    setValue("pincode", pincode, { shouldValidate: true });
  }

  function handleCustomVillageValue(village: string) {
    setValue("village", village, { shouldValidate: true });
  }

  useEffect(() => {
    let active = true;

    async function loadStates() {
      const nextStates: LocationLookupOption[] = [];

      if (hasSupabase) {
        try {
          const supabase = createClient();
          const { data, error } = await supabase.rpc("get_location_states");
          const rows = (data ?? []) as Array<{
            state: string;
            state_hi: string;
          }>;

          if (!error && rows.length) {
            nextStates.push(
              ...rows.map((row) => ({
                name: String(row.state),
                code: String(row.state_hi ?? ""),
              })),
            );
          }
        } catch {
          // Keep the form usable with local seed data and external fallback.
        }
      }

      try {
        nextStates.push(...(await fetchExternalStates()));
      } catch {
        // External fallback is best-effort only.
      }

      if (active) setRemoteStates(nextStates);
    }

    void loadStates();

    return () => {
      active = false;
    };
  }, [hasSupabase]);

  useEffect(() => {
    let active = true;
    setRemoteDistricts([]);
    setRemoteTehsils([]);
    setRemoteVillages([]);

    if (!selectedState) {
      return () => {
        active = false;
      };
    }

    async function loadDistricts() {
      const nextDistricts: LocationLookupOption[] = [];

      if (hasSupabase) {
        try {
          const supabase = createClient();
          const { data, error } = await supabase.rpc("get_location_districts", {
            p_state: selectedState,
          });
          const rows = (data ?? []) as Array<{ district: string }>;

          if (!error && rows.length) {
            nextDistricts.push(
              ...rows.map((row) => ({ name: String(row.district) })),
            );
          }
        } catch {
          // Keep the form usable with local seed data and external fallback.
        }
      }

      const stateId = optionIdByName(remoteStates, selectedState);
      if (stateId) {
        try {
          nextDistricts.push(...(await fetchExternalDistricts(stateId)));
        } catch {
          // External fallback is best-effort only.
        }
      }

      if (active) setRemoteDistricts(nextDistricts);
    }

    void loadDistricts();

    return () => {
      active = false;
    };
  }, [hasSupabase, remoteStates, selectedState]);

  useEffect(() => {
    let active = true;
    setRemoteTehsils([]);
    setRemoteVillages([]);

    if (!selectedState || !selectedDistrict) {
      return () => {
        active = false;
      };
    }

    async function loadTehsils() {
      const nextTehsils: LocationLookupOption[] = [];

      if (hasSupabase) {
        try {
          const supabase = createClient();
          const { data, error } = await supabase.rpc("get_location_tehsils", {
            p_district: selectedDistrict,
            p_state: selectedState,
          });
          const rows = (data ?? []) as Array<{ tehsil: string }>;

          if (!error && rows.length) {
            nextTehsils.push(
              ...rows.map((row) => ({ name: String(row.tehsil) })),
            );
          }
        } catch {
          // Keep the form usable with local seed data and external fallback.
        }
      }

      const districtId = optionIdByName(remoteDistricts, selectedDistrict);
      if (districtId) {
        try {
          nextTehsils.push(...(await fetchExternalTehsils(districtId)));
        } catch {
          // External fallback is best-effort only.
        }
      }

      if (active) setRemoteTehsils(nextTehsils);
    }

    void loadTehsils();

    return () => {
      active = false;
    };
  }, [hasSupabase, remoteDistricts, selectedDistrict, selectedState]);

  useEffect(() => {
    let active = true;
    setRemoteVillages([]);

    if (!selectedState || !selectedDistrict || !selectedTehsil) {
      return () => {
        active = false;
      };
    }

    async function loadVillages() {
      const nextVillages: VillageLookupOption[] = [];

      if (hasSupabase) {
        try {
          const supabase = createClient();
          const { data, error } = await supabase.rpc("get_location_villages", {
            p_district: selectedDistrict,
            p_state: selectedState,
            p_tehsil: selectedTehsil,
          });
          const rows = (data ?? []) as Array<{
            pincode: string;
            village: string;
          }>;

          if (!error && rows.length) {
            nextVillages.push(
              ...rows.map((row) => ({
                name: String(row.village),
                pincode: String(row.pincode ?? ""),
              })),
            );
          }
        } catch {
          // Keep the form usable with local seed data and external fallback.
        }
      }

      try {
        nextVillages.push(
          ...(await fetchExternalVillages({
            district: selectedDistrict,
            state: selectedState,
            tehsil: selectedTehsil,
          })),
        );
      } catch {
        // External fallback is best-effort only.
      }

      if (active) setRemoteVillages(nextVillages);
    }

    void loadVillages();

    return () => {
      active = false;
    };
  }, [hasSupabase, selectedDistrict, selectedState, selectedTehsil]);

  useEffect(() => {
    if (!selectedDistrict) {
      setIsAddingDistributor(false);
      setIsAddingRetailer(false);
      return;
    }

    if (selectedDistributor && !distributors.includes(selectedDistributor)) {
      setIsAddingDistributor(true);
    }
  }, [distributors, selectedDistrict, selectedDistributor]);

  useEffect(() => {
    if (!selectedDistributor) {
      setIsAddingRetailer(false);
      return;
    }

    if (selectedRetailer && !retailers.includes(selectedRetailer)) {
      setIsAddingRetailer(true);
    }
  }, [retailers, selectedDistributor, selectedRetailer]);

  useEffect(() => {
    if (!selectedDistrict) {
      setIsAddingTehsil(false);
      setIsAddingVillage(false);
      return;
    }

    if (
      selectedTehsil &&
      !tehsils.some((item) => locationKey(item) === locationKey(selectedTehsil))
    ) {
      setIsAddingTehsil(true);
    }
  }, [selectedDistrict, selectedTehsil, tehsils]);

  useEffect(() => {
    if (!selectedTehsil && !isAddingTehsil) {
      setIsAddingVillage(false);
      return;
    }

    if (
      selectedVillage &&
      !villages.some(
        (item) => locationKey(item) === locationKey(selectedVillage),
      )
    ) {
      setIsAddingVillage(true);
    }
  }, [isAddingTehsil, selectedTehsil, selectedVillage, villages]);

  useEffect(() => {
    if (
      !selectedState ||
      !selectedDistrict ||
      !selectedTehsil ||
      !selectedVillage ||
      isAddingVillage
    )
      return;
    const pincode =
      remoteVillages.find(
        (item) => locationKey(item.name) === locationKey(selectedVillage),
      )?.pincode ||
      getPincodeForVillage(
        locationRecords,
        selectedState,
        selectedDistrict,
        selectedTehsil,
        selectedVillage,
      );
    if (pincode) {
      setValue("pincode", pincode, { shouldValidate: true });
    }
  }, [
    locationRecords,
    isAddingVillage,
    remoteVillages,
    selectedDistrict,
    selectedState,
    selectedTehsil,
    selectedVillage,
    setValue,
  ]);

  useEffect(() => {
    const draft = loadDraft();
    if (draft) reset({ ...defaultFarmerValues, ...draft });
  }, [reset]);

  useEffect(() => {
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    const subscription = watch((values) => {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveDraft({
          ...defaultFarmerValues,
          ...values,
          files: (values.files ?? []) as FarmerFormValues["files"],
        } as FarmerFormValues);
      }, 350);
    });

    return () => {
      if (saveTimer) clearTimeout(saveTimer);
      subscription.unsubscribe();
    };
  }, [watch]);

  function nextStep() {
    setStep((current) => Math.min(current + 1, copy.steps.length - 1));
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
  }

  function captureLocation() {
    if (!navigator.geolocation) {
      toast.error(copy.gpsUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue("latitude", position.coords.latitude, {
          shouldValidate: true,
        });
        setValue("longitude", position.coords.longitude, {
          shouldValidate: true,
        });
        toast.success(copy.gpsCaptured);
      },
      () => toast.error(copy.gpsFailed),
      { enableHighAccuracy: true, timeout: 12_000 },
    );
  }

  async function saveOffline() {
    const valid = await trigger();
    if (!valid) {
      toast.error(copy.fixFields);
      return;
    }

    enqueueSubmission(getValues());
    clearDraft();
    reset(defaultFarmerValues);
    router.push("/farmers");
  }

  async function onSubmit(values: FarmerFormValues) {
    if (!online || !hasSupabase) {
      enqueueSubmission(values);
      clearDraft();
      reset(defaultFarmerValues);
      router.push("/farmers");
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitFarmer(values);
      clearDraft();
      router.push(`/farmers/${id}`);
    } catch (error) {
      toast.error(getSubmitErrorMessage(error, copy.submitError));
    } finally {
      setSubmitting(false);
    }
  }

  const progress = ((step + 1) / copy.steps.length) * 100;

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <Card className="glass-panel">
        <CardHeader className="gap-4">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <CardTitle>{copy.title}</CardTitle>
              <CardDescription>
                {copy.step} {step + 1} {copy.of} {copy.steps.length}:{" "}
                {copy.steps[step]}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant={online ? "secondary" : "warning"}>
                {online ? copy.online : copy.offline}
              </Badge>
              <Badge variant="info">{copy.draft}</Badge>
            </div>
          </div>
          <Progress value={progress} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9">
            {copy.steps.map((item, index) => (
              <button
                key={item}
                className={`rounded-md px-2 py-2 text-xs font-medium transition ${
                  index === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
                type="button"
                onClick={() => setStep(index)}
              >
                {item}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{copy.labels.state}</Label>
                <Select
                  {...stateField}
                  onChange={(event) => {
                    void stateField.onChange(event);
                    handleStateValue(event.currentTarget.value);
                  }}
                  onInput={(event) =>
                    handleStateValue(event.currentTarget.value)
                  }
                >
                  <option value="">{copy.select.state}</option>
                  {states.map((item) => (
                    <option key={item} value={item}>
                      {formatStateName(item, language)}
                    </option>
                  ))}
                </Select>
                <FieldError message={errors.state?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.city}</Label>
                <Select
                  {...districtField}
                  disabled={!selectedState}
                  onChange={(event) => {
                    void districtField.onChange(event);
                    handleDistrictValue(event.currentTarget.value);
                  }}
                  onInput={(event) =>
                    handleDistrictValue(event.currentTarget.value)
                  }
                >
                  <option value="">{copy.select.city}</option>
                  {districts.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
                <FieldError message={errors.district?.message} />
              </div>
              <div className="space-y-2">
                <Label>
                  {isAddingDistributor
                    ? copy.labels.newDistributor
                    : copy.labels.distributor}
                </Label>
                <Select
                  disabled={!selectedDistrict}
                  value={isAddingDistributor ? "__new__" : selectedDistributor}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === "__new__") {
                      setIsAddingDistributor(true);
                      setIsAddingRetailer(true);
                      setValue("distributor_name", "", {
                        shouldValidate: true,
                      });
                      setValue("retailer_name", "", { shouldValidate: true });
                      return;
                    }

                    setIsAddingDistributor(false);
                    setIsAddingRetailer(false);
                    setValue("distributor_name", value, {
                      shouldValidate: true,
                    });
                    setValue("retailer_name", "", { shouldValidate: true });
                  }}
                >
                  <option value="">{copy.select.distributor}</option>
                  {distributors.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option value="__new__">{copy.select.addDistributor}</option>
                </Select>
                {isAddingDistributor ? (
                  <Input
                    {...register("distributor_name")}
                    placeholder={copy.labels.newDistributor}
                    onChange={(event) => {
                      setValue("distributor_name", event.target.value, {
                        shouldValidate: true,
                      });
                      setValue("retailer_name", "");
                    }}
                  />
                ) : null}
                <FieldError message={errors.distributor_name?.message} />
              </div>
              <div className="space-y-2">
                <Label>
                  {isAddingRetailer
                    ? copy.labels.newRetailer
                    : copy.labels.retailer}
                </Label>
                <Select
                  disabled={!selectedDistributor && !isAddingDistributor}
                  value={isAddingRetailer ? "__new__" : selectedRetailer}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === "__new__") {
                      setIsAddingRetailer(true);
                      setValue("retailer_name", "", { shouldValidate: true });
                      return;
                    }

                    setIsAddingRetailer(false);
                    setValue("retailer_name", value, { shouldValidate: true });
                  }}
                >
                  <option value="">{copy.select.retailer}</option>
                  {retailers.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option value="__new__">{copy.select.addRetailer}</option>
                </Select>
                {isAddingRetailer ? (
                  <Input
                    {...register("retailer_name")}
                    placeholder={copy.labels.newRetailer}
                    onChange={(event) =>
                      setValue("retailer_name", event.target.value, {
                        shouldValidate: true,
                      })
                    }
                  />
                ) : null}
                <FieldError message={errors.retailer_name?.message} />
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{copy.labels.fullName}</Label>
                <Input {...register("full_name")} placeholder="Ramesh Jadhav" />
                <FieldError message={errors.full_name?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.age}</Label>
                <Input {...register("age")} min={18} type="number" />
                <FieldError message={errors.age?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.gender}</Label>
                <Select {...register("gender")}>
                  <option value="">{copy.select.gender}</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </Select>
                <FieldError message={errors.gender?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.phone}</Label>
                <Input
                  {...register("phone")}
                  inputMode="numeric"
                  placeholder="9876543210"
                />
                <FieldError message={errors.phone?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.alternatePhone}</Label>
                <Input {...register("alternate_phone")} inputMode="numeric" />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.aadhaar}</Label>
                <Input
                  {...register("aadhaar_number")}
                  inputMode="numeric"
                  placeholder="12 digits"
                />
                <FieldError message={errors.aadhaar_number?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.familyMembers}</Label>
                <Input {...register("family_members")} min={1} type="number" />
                <FieldError message={errors.family_members?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.education}</Label>
                <Select {...register("education")}>
                  <option value="">{copy.select.education}</option>
                  {educationLevels.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
                <FieldError message={errors.education?.message} />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  {isAddingTehsil ? copy.labels.newTehsil : copy.labels.tehsil}
                </Label>
                <Select
                  {...tehsilField}
                  disabled={!selectedDistrict}
                  value={isAddingTehsil ? "__new__" : selectedTehsil}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (value === "__new__") {
                      setIsAddingTehsil(true);
                      setIsAddingVillage(true);
                      setValue("tehsil", "", { shouldValidate: true });
                      setValue("village", "");
                      setValue("pincode", "");
                      setRemoteVillages([]);
                      return;
                    }

                    void tehsilField.onChange(event);
                    setIsAddingTehsil(false);
                    setIsAddingVillage(false);
                    handleTehsilValue(value);
                  }}
                  onInput={(event) =>
                    !isAddingTehsil &&
                    event.currentTarget.value !== "__new__" &&
                    handleTehsilValue(event.currentTarget.value)
                  }
                >
                  <option value="">{copy.select.tehsil}</option>
                  {tehsils.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option value="__new__">{copy.select.addTehsil}</option>
                </Select>
                {isAddingTehsil ? (
                  <Input
                    placeholder={copy.labels.newTehsil}
                    value={selectedTehsil}
                    onChange={(event) =>
                      handleCustomTehsilValue(event.currentTarget.value)
                    }
                  />
                ) : null}
                <FieldError message={errors.tehsil?.message} />
              </div>
              <div className="space-y-2">
                <Label>
                  {isAddingVillage
                    ? copy.labels.newVillage
                    : copy.labels.village}
                </Label>
                <Select
                  {...villageField}
                  disabled={!selectedTehsil && !isAddingTehsil}
                  value={isAddingVillage ? "__new__" : selectedVillage}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (value === "__new__") {
                      setIsAddingVillage(true);
                      setValue("village", "", { shouldValidate: true });
                      setValue("pincode", "");
                      return;
                    }

                    void villageField.onChange(event);
                    setIsAddingVillage(false);
                    handleVillageValue(value);
                  }}
                  onInput={(event) =>
                    !isAddingVillage &&
                    event.currentTarget.value !== "__new__" &&
                    handleVillageValue(event.currentTarget.value)
                  }
                >
                  <option value="">{copy.select.village}</option>
                  {villages.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option value="__new__">{copy.select.addVillage}</option>
                </Select>
                {isAddingVillage ? (
                  <Input
                    placeholder={copy.labels.newVillage}
                    value={selectedVillage}
                    onChange={(event) =>
                      handleCustomVillageValue(event.currentTarget.value)
                    }
                  />
                ) : null}
                <FieldError message={errors.village?.message} />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.pincode}</Label>
                <Input
                  {...register("pincode")}
                  inputMode="numeric"
                  readOnly={
                    !isAddingVillage &&
                    Boolean(selectedVillage && lookupPincode(selectedVillage))
                  }
                />
                <FieldError message={errors.pincode?.message} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>{copy.labels.fullAddress}</Label>
                <Textarea {...register("full_address")} />
                <FieldError message={errors.full_address?.message} />
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>{copy.labels.landOwned}</Label>
                  <Input
                    {...register("land_size")}
                    min={0.01}
                    step="0.01"
                    type="number"
                  />
                  <FieldError message={errors.land_size?.message} />
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.landUnit}</Label>
                  <Select {...register("land_unit")}>
                    <option value="acre">Acre</option>
                    <option value="hectare">Hectare</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.landType}</Label>
                  <Select {...register("land_type")}>
                    <option value="owned">Owned</option>
                    <option value="leased">Leased</option>
                    <option value="owned_and_leased">Owned and leased</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.mainCrops}</Label>
                <ToggleGrid
                  options={cropOptions}
                  value={watch("main_crops")}
                  onChange={(value) =>
                    setValue("main_crops", value, { shouldValidate: true })
                  }
                />
                <FieldError message={errors.main_crops?.message} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <Label>{copy.labels.secondaryCrops}</Label>
                  <ToggleGrid
                    options={cropOptions}
                    value={watch("secondary_crops")}
                    onChange={(value) => setValue("secondary_crops", value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.seasonalCrops}</Label>
                  <ToggleGrid
                    options={cropOptions}
                    value={watch("seasonal_crops")}
                    onChange={(value) => setValue("seasonal_crops", value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.production}</Label>
                <Input
                  {...register("annual_production_estimate")}
                  placeholder="42 quintals"
                />
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{copy.labels.irrigation}</Label>
                  <Select {...register("irrigation_type")}>
                    <option value="">{copy.select.irrigation}</option>
                    {irrigationTypes.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                  <FieldError message={errors.irrigation_type?.message} />
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.waterSource}</Label>
                  <Select {...register("water_source")}>
                    <option value="">{copy.select.water}</option>
                    {waterSources.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                  <FieldError message={errors.water_source?.message} />
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.tractor}</Label>
                  <Select {...register("tractor_available")}>
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.fertilizer}</Label>
                  <Select {...register("fertilizer_type")}>
                    <option value="">{copy.select.fertilizer}</option>
                    {fertilizerTypes.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>{copy.labels.seed}</Label>
                  <Select {...register("seed_type")}>
                    <option value="">{copy.select.seed}</option>
                    {seedTypes.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <Label>{copy.labels.tools}</Label>
                  <ToggleGrid
                    options={toolsUsed}
                    value={watch("tools_used")}
                    onChange={(value) => setValue("tools_used", value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{copy.labels.machinery}</Label>
                  <ToggleGrid
                    options={machineryOptions}
                    value={watch("machinery")}
                    onChange={(value) => setValue("machinery", value)}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{copy.labels.problemTags}</Label>
                <ToggleGrid
                  options={problemTags}
                  value={watch("problems")}
                  onChange={(value) => setValue("problems", value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.customProblem}</Label>
                <Textarea
                  {...register("custom_problem")}
                  placeholder="Describe any local challenge"
                />
              </div>
            </div>
          ) : null}

          {step === 6 ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{copy.labels.bank}</Label>
                <Select {...register("bank_account_available")}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.kcc}</Label>
                <Select {...register("kcc_loan")}>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.insurance}</Label>
                <Select {...register("insurance")}>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{copy.labels.schemes}</Label>
                <Input
                  {...register("government_scheme_usage")}
                  placeholder="PM-KISAN, PMFBY"
                />
              </div>
            </div>
          ) : null}

          {step === 7 ? (
            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
              <div className="space-y-4">
                <Button type="button" onClick={captureLocation}>
                  <Crosshair className="size-4" />
                  {copy.buttons.captureGps}
                </Button>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{copy.labels.latitude}</Label>
                    <Input
                      {...register("latitude")}
                      type="number"
                      step="0.000001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{copy.labels.longitude}</Label>
                    <Input
                      {...register("longitude")}
                      type="number"
                      step="0.000001"
                    />
                  </div>
                </div>
              </div>
              <MapPreview latitude={latitude} longitude={longitude} />
            </div>
          ) : null}

          {step === 8 ? (
            <div className="space-y-3">
              <ImageUploadField
                attachments={files}
                onChange={(nextFiles) =>
                  setValue("files", nextFiles, { shouldValidate: true })
                }
              />
              <p className="text-sm text-muted-foreground">{copy.imageHelp}</p>
            </div>
          ) : null}

          <div className="flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Button
                className="w-full sm:w-auto"
                disabled={step === 0}
                type="button"
                variant="outline"
                onClick={previousStep}
              >
                <ChevronLeft className="size-4" />
                {copy.buttons.back}
              </Button>
              <Button
                className="w-full sm:w-auto"
                type="button"
                variant="secondary"
                onClick={saveOffline}
              >
                <Save className="size-4" />
                {copy.buttons.saveOffline}
              </Button>
            </div>
            <div className="flex gap-2 sm:justify-end">
              {step < copy.steps.length - 1 ? (
                <Button
                  className="w-full sm:w-auto"
                  type="button"
                  onClick={nextStep}
                >
                  {copy.buttons.next}
                  <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button
                  className="w-full sm:w-auto"
                  disabled={submitting}
                  type="submit"
                >
                  <CloudUpload className="size-4" />
                  {submitting ? copy.buttons.uploading : copy.buttons.submit}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
