export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          role: "admin" | "field_agent";
          full_name: string;
          phone: string | null;
          assigned_region: string | null;
          approval_status: "pending" | "approved" | "rejected";
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          role?: "admin" | "field_agent";
          full_name: string;
          phone?: string | null;
          assigned_region?: string | null;
          approval_status?: "pending" | "approved" | "rejected";
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
        };
        Update: {
          role?: "admin" | "field_agent";
          full_name?: string;
          phone?: string | null;
          assigned_region?: string | null;
          approval_status?: "pending" | "approved" | "rejected";
          approved_by?: string | null;
          approved_at?: string | null;
        };
      };
      location_master: {
        Row: {
          id: number;
          state_code: number | null;
          state: string;
          state_hi: string;
          district_code: number | null;
          district: string;
          subdistrict_code: number | null;
          tehsil: string;
          village_code: number | null;
          village: string;
          pincode: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          state_code?: number | null;
          state: string;
          state_hi: string;
          district_code?: number | null;
          district: string;
          subdistrict_code?: number | null;
          tehsil: string;
          village_code?: number | null;
          village: string;
          pincode?: string;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["location_master"]["Insert"]
        >;
      };
      location_district_master: {
        Row: {
          id: number;
          state_code: number | null;
          state: string;
          state_hi: string;
          district_code: number | null;
          district: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          state_code?: number | null;
          state: string;
          state_hi: string;
          district_code?: number | null;
          district: string;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["location_district_master"]["Insert"]
        >;
      };
      farmers: {
        Row: {
          id: string;
          farmer_code: string;
          full_name: string;
          age: number;
          gender: string;
          phone: string;
          alternate_phone: string | null;
          aadhaar_number_encrypted: string | null;
          aadhaar_last4: string | null;
          family_members: number;
          education: string;
          distributor_name: string | null;
          retailer_name: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          farmer_code: string;
          full_name: string;
          age: number;
          gender: string;
          phone: string;
          alternate_phone?: string | null;
          aadhaar_number_encrypted?: string | null;
          aadhaar_last4?: string | null;
          family_members: number;
          education: string;
          distributor_name?: string | null;
          retailer_name?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["farmers"]["Insert"]>;
      };
      addresses: {
        Row: {
          id: string;
          farmer_id: string;
          state: string;
          district: string;
          tehsil: string;
          village: string;
          pincode: string;
          full_address: string;
          latitude: number | null;
          longitude: number | null;
        };
        Insert: Omit<Database["public"]["Tables"]["addresses"]["Row"], "id"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["addresses"]["Insert"]>;
      };
      agricultural_details: {
        Row: {
          id: string;
          farmer_id: string;
          land_size: number;
          land_unit: "acre" | "hectare";
          land_type: "owned" | "leased" | "owned_and_leased";
          irrigation_type: string;
          water_source: string;
          machinery: string[];
          fertilizer_type: string;
          seed_type: string;
          tools_used: string[];
          tractor_available: boolean;
          annual_production_estimate: string | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["agricultural_details"]["Row"],
          "id"
        > & {
          id?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["agricultural_details"]["Insert"]
        >;
      };
      crops: {
        Row: {
          id: string;
          farmer_id: string;
          crop_name: string;
          season: string;
          production_estimate: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["crops"]["Row"], "id"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["crops"]["Insert"]>;
      };
      farmer_problems: {
        Row: {
          id: string;
          farmer_id: string;
          problem_type: string;
          description: string | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["farmer_problems"]["Row"],
          "id"
        > & {
          id?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["farmer_problems"]["Insert"]
        >;
      };
      uploaded_files: {
        Row: {
          id: string;
          farmer_id: string;
          file_type: string;
          file_url: string;
          storage_path: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["uploaded_files"]["Row"],
          "id" | "created_at"
        > & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["uploaded_files"]["Insert"]
        >;
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string;
          farmer_id: string | null;
          action: string;
          metadata: Json;
          device_info: Json;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["audit_logs"]["Row"],
          "id" | "created_at"
        > & {
          id?: string;
          created_at?: string;
        };
        Update: never;
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_user_role: {
        Args: Record<PropertyKey, never>;
        Returns: "admin" | "field_agent";
      };
      user_can_access_farmer: {
        Args: {
          farmer_owner: string;
          farmer_state: string;
          farmer_district: string;
        };
        Returns: boolean;
      };
      create_farmer_secure: {
        Args: { payload: Json };
        Returns: string;
      };
      get_location_states: {
        Args: Record<PropertyKey, never>;
        Returns: Array<{ state: string; state_hi: string }>;
      };
      get_location_districts: {
        Args: { p_state: string };
        Returns: Array<{ district: string }>;
      };
      get_location_tehsils: {
        Args: { p_district: string; p_state: string };
        Returns: Array<{ tehsil: string }>;
      };
      get_location_villages: {
        Args: { p_district: string; p_state: string; p_tehsil: string };
        Returns: Array<{ pincode: string; village: string }>;
      };
    };
    Enums: {
      app_role: "admin" | "field_agent";
      approval_status: "pending" | "approved" | "rejected";
      land_type: "owned" | "leased" | "owned_and_leased";
      land_unit: "acre" | "hectare";
    };
  };
};
