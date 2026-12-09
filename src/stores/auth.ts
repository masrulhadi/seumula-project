import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";

import { errorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { signOut as signOutRequest } from "@/services/auth";

type AuthState = {
  session: Session | null;
  isLoading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

let initialization: Promise<void> | null = null;
let stopListening: (() => void) | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  isLoading: true,
  error: null,

  initialize: () => {
    if (initialization) {
      return initialization;
    }

    initialization = (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          throw error;
        }
        set({ session: data.session, isLoading: false });
      } catch (error) {
        set({
          session: null,
          isLoading: false,
          error: errorMessage(error, "Gagal memulihkan sesi."),
        });
      }

      if (!stopListening) {
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          set({ session });
        });
        stopListening = () => data.subscription.unsubscribe();
      }
    })();

    return initialization;
  },

  signOut: async () => {
    set({ error: null });
    try {
      await signOutRequest();
      set({ session: null });
    } catch (error) {
      const message = errorMessage(error, "Gagal keluar.");
      set({ error: message });
      throw new Error(message);
    }
  },

  clearError: () => set({ error: null }),
}));
