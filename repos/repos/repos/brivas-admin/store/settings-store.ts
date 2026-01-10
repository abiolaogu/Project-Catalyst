import api from "@/lib/api";
import { create } from "zustand";

interface LegalInfo {
  compliance: string | null;
  privacy_policy: string | null;
  term_of_service: string | null;
}

interface PreferenceItem {
  name: string;
  uid: string;
  slug: string;
  isEnabled: boolean;
}

export interface settingState {
  // Legal info state
  isLegalLoading: boolean;
  isLegalError: string | null;
  legalInfo: LegalInfo;
  fetchLegalInfo: () => Promise<void>;
  updateLegalInfo: (data: Partial<LegalInfo>) => Promise<void>;
  
  // Preferences state
  isPreferencesLoading: boolean;
  isPreferencesError: string | null;
  preferences: PreferenceItem[];
  fetchPreferences: () => Promise<void>;
  updatePreference: (uid: string, isEnabled: boolean) => Promise<void>;
  
  // Helper methods to get specific preferences by slug
  getPreferenceBySlug: (slug: string) => PreferenceItem | undefined;
}

export const settingsStore = create<settingState>((set, get) => ({
  // Legal info initial state
  isLegalError: null,
  isLegalLoading: false,
  legalInfo: {
    compliance: null,
    privacy_policy: null,
    term_of_service: null,
  },

  // Preferences initial state
  isPreferencesLoading: false,
  isPreferencesError: null,
  preferences: [],

  fetchLegalInfo: async () => {
    set({ isLegalLoading: true, isLegalError: null });
    try {
      const response = await api.get("/settings/legalCompliance");
      console.log("Setting FETCH legal", response);

      // Accept either response.data or response.data.data
      const payload = response?.data?.data ?? response?.data ?? null;

      if (response?.status === 200 && payload) {
        set({
          legalInfo: {
            compliance: payload.compliance ?? null,
            privacy_policy: payload.privacy_policy ?? null,
            term_of_service: payload.term_of_service ?? null,
          },
          isLegalError: null,
        });
      } else {
        set({
          isLegalError: (payload && payload.message) || "Failed to fetch legal info.",
        });
      }
    } catch (error: any) {
      console.error("Fetch legal info error:", error);
      set({ isLegalError: error?.message ?? "An unexpected error occurred." });
    } finally {
      set({ isLegalLoading: false });
    }
  },

  updateLegalInfo: async (data) => {
    set({ isLegalLoading: true, isLegalError: null });
    try {
      const response = await api.put("/settings/legalCompliance", data);
      console.log("Setting PUT legal", response);

      const payload = response?.data?.data ?? response?.data ?? null;

      if (response?.status === 200 && payload) {
        set({
          legalInfo: {
            compliance: payload.compliance ?? data.compliance ?? null,
            privacy_policy: payload.privacy_policy ?? data.privacy_policy ?? null,
            term_of_service: payload.term_of_service ?? data.term_of_service ?? null,
          },
          isLegalError: null,
        });
      } else {
        set({ isLegalError: (payload && payload.message) || "Failed to update legal info." });
      }
    } catch (error: any) {
      console.error("Update legal info error:", error);
      set({ isLegalError: error?.message ?? "An unexpected error occurred." });
      throw error;
    } finally {
      set({ isLegalLoading: false });
    }
  },

  fetchPreferences: async () => {
    set({ isPreferencesLoading: true, isPreferencesError: null });
    try {
      const response = await api.get("/settings/preference");
      console.log("Setting FETCH preferences", response);

      const payload = response?.data?.data ?? response?.data ?? null;

      if (response?.status === 200 && payload && Array.isArray(payload)) {
        set({
          preferences: payload,
          isPreferencesError: null,
        });
      } else {
        set({
          isPreferencesError: (response?.data?.message) || "Failed to fetch preferences.",
        });
      }
    } catch (error: any) {
      console.error("Fetch preferences error:", error);
      set({ isPreferencesError: error?.message ?? "An unexpected error occurred." });
    } finally {
      set({ isPreferencesLoading: false });
    }
  },

  updatePreference: async (uid: string, isEnabled: boolean) => {
    set({ isPreferencesLoading: true, isPreferencesError: null });
    try {
      const response = await api.put(`/settings/preference/${uid}`, { isEnabled });
      console.log("Setting PUT preference", response);

      if (response?.status === 200) {
        // Update the local state optimistically
        const currentPreferences = get().preferences;
        const updatedPreferences = currentPreferences.map(pref =>
          pref.uid === uid ? { ...pref, isEnabled } : pref
        );
        
        set({
          preferences: updatedPreferences,
          isPreferencesError: null,
        });
      } else {
        set({ 
          isPreferencesError: (response?.data?.message) || "Failed to update preference." 
        });
        throw new Error("Failed to update preference");
      }
    } catch (error: any) {
      console.error("Update preference error:", error);
      set({ isPreferencesError: error?.message ?? "An unexpected error occurred." });
      
      // Revert the optimistic update by refetching
      get().fetchPreferences();
      throw error;
    } finally {
      set({ isPreferencesLoading: false });
    }
  },

  getPreferenceBySlug: (slug: string) => {
    return get().preferences.find(pref => pref.slug === slug);
  },
}));