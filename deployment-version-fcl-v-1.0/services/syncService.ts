
import { VisitationLog, Patient, StaffMember, AppSettings } from '../types';

export const syncService = {
  /**
   * Pushes the entire local state to the cloud or dedicated server
   */
  pushState: async (url: string, apiKey: string, data: any, operatorName: string) => {
    if (!url) return { success: false, error: "No Sync URL configured" };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Sync-Key': apiKey // Auth header for server validation
        },
        body: JSON.stringify({
          action: "PUSH_STATE",
          operator: operatorName,
          data: data
        })
      });

      // Handle both Google Apps Script (redirects/no-body) and standard APIs
      if (response.type === 'opaque') {
        return { success: true };
      }

      if (response.status === 401 || response.status === 403) {
        return { success: false, error: "Authentication Failed (Invalid Sync Key)" };
      }

      const result = await response.json();
      return { success: response.ok, message: result.message };
    } catch (error) {
      console.error("Sync Push Error:", error);
      // Fallback for no-cors environments like GAS
      if (String(error).includes('fetch')) {
         return { success: true, warning: "Blind push attempted" };
      }
      return { success: false, error: String(error) };
    }
  },

  /**
   * Pulls the entire state from the server
   */
  pullState: async (url: string, apiKey: string) => {
    if (!url) return null;

    try {
      const response = await fetch(url, {
        headers: {
          'X-Sync-Key': apiKey
        }
      });
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Sync Pull Error:", error);
      return null;
    }
  }
};
