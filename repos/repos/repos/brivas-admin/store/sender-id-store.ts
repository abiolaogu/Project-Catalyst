// original code before refactor
// import type { StateCreator } from "zustand"
// import type { SenderIdRequest, SenderIdMetrics, SenderIdDetail, ValidateSenderIdRequest } from "../types/api"

// export interface SenderIdsSlice {
//   // State
//   senderIds: SenderIdRequest[]
//   senderIdMetrics: SenderIdMetrics | null
//   senderIdDetail: SenderIdDetail | null
//   isLoading: boolean
//   error: string | null

//   // Actions
//   fetchSenderIds: (page?: number, search?: string) => Promise<void>
//   fetchSenderIdMetrics: (page?: number, search?: string) => Promise<void>
//   fetchSenderIdDetail: (id: string | number) => Promise<void>
//   validateSenderId: (id: string | number, payload: ValidateSenderIdRequest) => Promise<void>
//   clearError: () => void
// }

// export const createSenderIdsSlice: StateCreator<SenderIdsSlice> = (set, get) => ({
//   // Initial state
//   senderIds: [],
//   senderIdMetrics: null,
//   senderIdDetail: null,
//   isLoading: false,
//   error: null,

//   // Actions
//   fetchSenderIds: async (page?: number, search?: string) => {
//     set({ isLoading: true, error: null })

//     try {
//       const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests?page=1&search=to`
//       const url = new URL(baseUrl)
//       url.searchParams.set("page", String(page ?? 1))
//       if (search && search.trim().length > 0) {
//         url.searchParams.set("search", search)
//       }

//       const response = await fetch(url.toString(), {
//         method: "GET",
//         credentials: "include",
//       })

//       if (!response.ok) {
//         throw new Error("Failed to fetch sender IDs")
//       }

//       const json = await response.json()
//       console.log("[senderId-store] raw response:", json)
//       const items: SenderIdRequest[] = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.results)
//         ? json.results
//         : []

//       // console.log("[senderId-store] normalized items count:", items.length)
//       set({ senderIds: items, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch sender IDs",
//         isLoading: false,
//       })
//     }
//   },

//   fetchSenderIdMetrics: async (page?: number, search?: string) => {
//     set({ isLoading: true, error: null })

//     try {
//       const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/metrics?page=1&search=Azu'`
//       const url = new URL(baseUrl)
//       url.searchParams.set("page", String(page ?? 1))
//       if (search && search.trim().length > 0) {
//         url.searchParams.set("search", search)
//       }

//       const response = await fetch(url.toString(), {
//         method: "GET",
//         credentials: "include",
//       })

//       if (!response.ok) {
//         throw new Error("Failed to fetch sender ID metrics")
//       }

//       const json = await response.json()
      
      
//       // Expected shapes:
//       // 1) { status: 'success', data: [ { status: 'pending', count: 1 }, { status: 'approved', count: 81 } ], message: '' }
//       // 2) [ { status: 'pending', count: 1 }, ... ]
//       // Normalize to SenderIdMetrics
//       const array = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.results)
//         ? json.results
//         : []


//       const initial: SenderIdMetrics = { pending: 0, approved: 0, denied: 0 }
//       const normalized = (array as Array<{ status?: string; count?: number }>).reduce((acc, item) => {
//         const key = (item.status ?? '').toString().toLowerCase()
//         const count = Number(item.count ?? 0)
//         if (key === 'pending') acc.pending += count
//         else if (key === 'approved') acc.approved += count
//         else if (key === 'denied' || key === 'rejected') acc.denied += count
//         return acc
//       }, initial)

//       set({ senderIdMetrics: normalized, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch sender ID metrics",
//         isLoading: false,
//       })
//     }
//   },


//   fetchSenderIdDetail: async (id: string | number) => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/${id}`, {
//         method: "GET",
//         credentials: "include",
//       })

//       if (!response.ok) {
//         const maybeJson = await response.json().catch(() => null)
//         const message = (maybeJson as any)?.message || "Failed to fetch sender ID detail"
//         throw new Error(message)
//       }

//       const json = await response.json()
//       // Accept either direct object or { data: {...} }
//       const detailRaw: SenderIdDetail | any = (json && typeof json === 'object' && !Array.isArray(json) && json.data)
//         ? json.data
//         : json

//       // Normalize docs: API may return null, array, or object map like { cac: {...}, license: {...} }
//       const docsRaw = (detailRaw as any)?.docs ?? null
//       let docsNormalized: Array<{ name: string; path: string; mimetype: string; originalname?: string; filename?: string; size?: number; kind?: string }> = []

//       if (Array.isArray(docsRaw)) {
//         docsNormalized = (docsRaw as Array<any>).map((d, index) => ({
//           name: d?.name ?? `Document ${index + 1}`,
//           path: d?.path ?? '',
//           mimetype: d?.mimetype ?? 'application/pdf',
//         }))
//       } else if (docsRaw && typeof docsRaw === 'object') {
//         const keyToLabel: Record<string, string> = {
//           cac: 'CAC Certificate',
//           license: 'Business License',
//           other: 'Supporting Document',
//           others: 'Supporting Document',
//         }
//         docsNormalized = Object.entries(docsRaw as Record<string, any>)
//           .flatMap(([key, value]) => {
//             const label = keyToLabel[key.toLowerCase()] ?? key
//             if (Array.isArray(value)) {
//               return value
//                 .filter((v) => v && (v.path || v.filename || v.originalname))
//                 .map((v) => ({
//                   name: v?.name ?? v?.originalname ?? label,
//                   path: v?.path ?? '',
//                   mimetype: v?.mimetype ?? 'application/octet-stream',
//                   originalname: v?.originalname,
//                   filename: v?.filename,
//                   size: v?.size,
//                   kind: key,
//                 }))
//             }
//             if (value && typeof value === 'object' && (value.path || value.filename || value.originalname)) {
//               return [{
//                 name: (value as any)?.name ?? (value as any)?.originalname ?? label,
//                 path: (value as any)?.path ?? '',
//                 mimetype: (value as any)?.mimetype ?? 'application/octet-stream',
//                 originalname: (value as any)?.originalname,
//                 filename: (value as any)?.filename,
//                 size: (value as any)?.size,
//                 kind: key,
//               }]
//             }
//             return []
//           })
//       } else {
//         docsNormalized = []
//       }

//       const detail: SenderIdDetail = {
//         ...detailRaw,
//         // Preserve original fields; add normalized docs array for UI consumption
//         docs: docsNormalized,
//       }

//       set({ senderIdDetail: detail, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch sender ID detail",
//         isLoading: false,
//       })
//     }
//   },

//   validateSenderId: async (id: string | number, payload: ValidateSenderIdRequest) => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/${id}/validate`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify(payload),
//       })

//       const json = await response.json().catch(() => null)

//       if (!response.ok) {
//         const message = (json as any)?.message || (json as any)?.msg || "Failed to validate sender ID"
//         throw new Error(message)
//       }

//       // Optionally refresh detail after validation
//       await get().fetchSenderIdDetail(id)

//       set({ isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to validate sender ID",
//         isLoading: false,
//       })
//     }
//   },

//   clearError: () => set({ error: null }),
// })
//original code before refactor ends here....



// import type { StateCreator } from "zustand"
// import type { SenderIdRequest, SenderIdMetrics, SenderIdDetail, ValidateSenderIdRequest } from "../types/api"

// export interface SenderIdsSlice {
//   // State
//   senderIds: SenderIdRequest[]
//   senderIdMetrics: SenderIdMetrics | null
//   senderIdDetail: SenderIdDetail | null
//   isLoading: boolean
//   error: string | null

//   // Actions
//   fetchSenderIds: (page?: number, search?: string) => Promise<void>
//   fetchSenderIdMetrics: (page?: number, search?: string) => Promise<void>
//   fetchSenderIdDetail: (id: string | number) => Promise<void>
//   validateSenderId: (id: string | number, payload: ValidateSenderIdRequest) => Promise<void>
//   clearError: () => void
// }

// export const createSenderIdsSlice: StateCreator<SenderIdsSlice> = (set, get) => ({
//   // Initial state
//   senderIds: [],
//   senderIdMetrics: null,
//   senderIdDetail: null,
//   isLoading: false,
//   error: null,

//   // Actions
//   fetchSenderIds: async (page?: number, search?: string) => {
//     set({ isLoading: true, error: null })

//     try {
//       const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests?page=1&search=to`
//       const url = new URL(baseUrl)
//       url.searchParams.set("page", String(page ?? 1))
//       if (search && search.trim().length > 0) {
//         url.searchParams.set("search", search)
//       }

//       const response = await fetch(url.toString(), {
//         method: "GET",
//         credentials: "include",
//       })

//       if (!response.ok) {
//         throw new Error("Failed to fetch sender IDs")
//       }

//       const json = await response.json()
//       console.log("[senderId-store]  response:", json)
//       const items: SenderIdRequest[] = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.results)
//         ? json.results
//         : []

//       // console.log("[senderId-store] normalized items count:", items.length)
//       set({ senderIds: items, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch sender IDs",
//         isLoading: false,
//       })
//     }
//   },

//   fetchSenderIdMetrics: async (page?: number, search?: string) => {
//     set({ isLoading: true, error: null })

//     try {
//       const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/metrics?page=1&search=Azu'`
//       const url = new URL(baseUrl)
//       url.searchParams.set("page", String(page ?? 1))
//       if (search && search.trim().length > 0) {
//         url.searchParams.set("search", search)
//       }

//       const response = await fetch(url.toString(), {
//         method: "GET",
//         credentials: "include",
//       })

//       if (!response.ok) {
//         throw new Error("Failed to fetch sender ID metrics")
//       }

//       const json = await response.json()
//       console.log("[senderIdMetrics-store] response:", json)
      
//       // Expected shapes:
//       // 1) { status: 'success', data: [ { status: 'pending', count: 1 }, { status: 'approved', count: 81 } ], message: '' }
//       // 2) [ { status: 'pending', count: 1 }, ... ]
//       // Normalize to SenderIdMetrics
//       const array = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.results)
//         ? json.results
//         : []

//       // console.log("[senderIdMetrics-store] extracted array:", array)

//       const initial: SenderIdMetrics = { pending: 0, approved: 0, denied: 0 }
//       const normalized = (array as Array<{ status?: string; count?: number }>).reduce((acc, item) => {
//         const key = (item.status ?? '').toString().toLowerCase()
//         const count = Number(item.count ?? 0)
//         if (key === 'pending') acc.pending += count
//         else if (key === 'approved') acc.approved += count
//         else if (key === 'denied' || key === 'rejected') acc.denied += count
//         return acc
//       }, initial)

//       // console.log("[senderIdMetrics-store] normalized metrics:", normalized)

//       set({ senderIdMetrics: normalized, isLoading: false })
//     } catch (error) {
//       console.error("[senderIdMetrics-store] error:", error)
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch sender ID metrics",
//         isLoading: false,
//       })
//     }
//   },

 
//     fetchSenderIdDetail: async (id: string | number) => {
//     set({ isLoading: true, error: null });

//     try {
//       // 👇 Adjust depending on your API (query param or not)
//       const response = await fetch(
//         `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/2?id=${id}`,
//         {
//           method: "GET",
//           credentials: "include",
//         }
//       );

//       // Parse JSON once, regardless of status
//       const json = await response.json().catch(() => null);
//       console.log("[senderIdDetail-store] response:", json);

//       if (!response.ok) {
//         const message = (json as any)?.message || "Failed to fetch sender ID detail";
//         throw new Error(message);
//       }

//       // Accept either direct object or { data: {...} }
//       const detailRaw: SenderIdDetail | any =
//         json && typeof json === "object" && !Array.isArray(json) && json.data
//           ? json.data
//           : json;

//       // Normalize docs: API may return null, array, or object map like { cac: {...}, license: {...} }
//       const docsRaw = (detailRaw as any)?.docs ?? null;
//       let docsNormalized: Array<{
//         name: string;
//         path: string;
//         mimetype: string;
//         originalname?: string;
//         filename?: string;
//         size?: number;
//         kind?: string;
//       }> = [];

//       if (Array.isArray(docsRaw)) {
//         docsNormalized = docsRaw.map((d, index) => ({
//           name: d?.name ?? `Document ${index + 1}`,
//           path: d?.path ?? "",
//           mimetype: d?.mimetype ?? "application/pdf",
//         }));
//       } else if (docsRaw && typeof docsRaw === "object") {
//         const keyToLabel: Record<string, string> = {
//           cac: "CAC Certificate",
//           license: "Business License",
//           other: "Supporting Document",
//           others: "Supporting Document",
//         };

//         docsNormalized = Object.entries(docsRaw).flatMap(([key, value]) => {
//           const label = keyToLabel[key.toLowerCase()] ?? key;

//           if (Array.isArray(value)) {
//             return value
//               .filter((v) => v && (v.path || v.filename || v.originalname))
//               .map((v) => ({
//                 name: v?.name ?? v?.originalname ?? label,
//                 path: v?.path ?? "",
//                 mimetype: v?.mimetype ?? "application/octet-stream",
//                 originalname: v?.originalname,
//                 filename: v?.filename,
//                 size: v?.size,
//                 kind: key,
//               }));
//           }

//           if (
//             value &&
//             typeof value === "object" &&
//             (
//               (value as any)?.path ||
//               (value as any)?.filename ||
//               (value as any)?.originalname
//             )
//           ) {
//             return [
//               {
//                 name: (value as any)?.name ?? (value as any)?.originalname ?? label,
//                 path: (value as any)?.path ?? "",
//                 mimetype: (value as any)?.mimetype ?? "application/octet-stream",
//                 originalname: (value as any)?.originalname,
//                 filename: (value as any)?.filename,
//                 size: (value as any)?.size,
//                 kind: key,
//               },
//             ];
//           }

//           return [];
//         });
//       }

//       const detail: SenderIdDetail = {
//         ...detailRaw,
//         docs: docsNormalized, // normalized docs for UI
//       };

//       set({ senderIdDetail: detail, isLoading: false });
//     } catch (error) {
//       set({
//         error:
//           error instanceof Error ? error.message : "Failed to fetch sender ID detail",
//         isLoading: false,
//       });
//     }
//   },


//   validateSenderId: async (id: string | number, payload: ValidateSenderIdRequest) => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/7/validate`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify(payload),
//       })

//       const json = await response.json().catch(() => null)
//       console.log("[validateSenderId-store] response:", json)

//       if (!response.ok) {
//         const message = (json as any)?.message || (json as any)?.msg || "Failed to validate sender ID"
//         throw new Error(message)
//       }

//       // Optionally refresh detail after validation
//       await get().fetchSenderIdDetail(id)

//       set({ isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to validate sender ID",
//         isLoading: false,
//       })
//     }
//   },

//   clearError: () => set({ error: null }),
// })


import type { StateCreator } from "zustand"
import type { SenderIdRequest, SenderIdMetrics, SenderIdDetail, ValidateSenderIdRequest } from "../types/api"

export interface SenderIdsSlice {
  // State
  senderIds: SenderIdRequest[]
  senderIdMetrics: SenderIdMetrics | null
  senderIdDetail: SenderIdDetail | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchSenderIds: (page?: number, search?: string) => Promise<void>
  fetchSenderIdMetrics: (page?: number, search?: string) => Promise<void>
  fetchSenderIdDetail: (id: string | number) => Promise<void>
  validateSenderId: (id: string | number, payload: ValidateSenderIdRequest) => Promise<void>
  clearError: () => void
}

export const createSenderIdsSlice: StateCreator<SenderIdsSlice> = (set, get) => ({
  // Initial state
  senderIds: [],
  senderIdMetrics: null,
  senderIdDetail: null,
  isLoading: false,
  error: null,

  // Actions
  fetchSenderIds: async (page?: number, search?: string) => {
    set({ isLoading: true, error: null })

    try {
      // Fixed: Remove hardcoded search parameter
      const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests`
      const url = new URL(baseUrl)
      url.searchParams.set("page", String(page ?? 1))
      if (search && search.trim().length > 0) {
        url.searchParams.set("search", search)
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        credentials: "include",
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[senderId-store] API error:", errorText)
        throw new Error("Failed to fetch sender IDs")
      }

      const json = await response.json()
      console.log("[senderId-store] response:", json)
      
      // Handle different response structures more robustly
      let items: SenderIdRequest[] = []
      
      if (Array.isArray(json)) {
        items = json
      } else if (Array.isArray(json?.data)) {
        items = json.data
      } else if (Array.isArray(json?.results)) {
        items = json.results
      } else if (json?.data && typeof json.data === 'object') {
        // Handle paginated response: { data: [...], total: X, page: Y }
        items = Array.isArray(json.data) ? json.data : []
      } else if (json && typeof json === 'object') {
        // Try to extract any array from the response
        const possibleArrays = Object.values(json).filter(val => Array.isArray(val))
        if (possibleArrays.length > 0) {
          items = possibleArrays[0] as SenderIdRequest[]
        }
      }

      console.log("[senderId-store] normalized items count:", items.length)
      set({ senderIds: items, isLoading: false })
    } catch (error) {
      console.error("[senderId-store] error:", error)
      set({
        error: error instanceof Error ? error.message : "Failed to fetch sender IDs",
        isLoading: false,
      })
    }
  },

  fetchSenderIdMetrics: async (page?: number, search?: string) => {
    set({ isLoading: true, error: null })

    try {
      // Fixed: Remove hardcoded search parameter
      const baseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/metrics`
      const url = new URL(baseUrl)
      url.searchParams.set("page", String(page ?? 1))
      if (search && search.trim().length > 0) {
        url.searchParams.set("search", search)
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        credentials: "include",
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[senderIdMetrics-store] API error:", errorText)
        throw new Error("Failed to fetch sender ID metrics")
      }

      const json = await response.json()
      console.log("[senderIdMetrics-store] response:", json)
      
      // Expected shapes:
      // 1) { status: 'success', data: [ { status: 'pending', count: 1 }, { status: 'approved', count: 81 } ], message: '' }
      // 2) [ { status: 'pending', count: 1 }, ... ]
      // Normalize to SenderIdMetrics
      const array = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.results)
        ? json.results
        : []

      console.log("[senderIdMetrics-store] extracted array:", array)

      const initial: SenderIdMetrics = { pending: 0, approved: 0, denied: 0 }
      const normalized = (array as Array<{ status?: string; count?: number }>).reduce((acc, item) => {
        const key = (item.status ?? '').toString().toLowerCase()
        const count = Number(item.count ?? 0)
        if (key === 'pending') acc.pending += count
        else if (key === 'approved') acc.approved += count
        else if (key === 'denied' || key === 'rejected') acc.denied += count
        return acc
      }, initial)

      console.log("[senderIdMetrics-store] normalized metrics:", normalized)

      set({ senderIdMetrics: normalized, isLoading: false })
    } catch (error) {
      console.error("[senderIdMetrics-store] error:", error)
      set({
        error: error instanceof Error ? error.message : "Failed to fetch sender ID metrics",
        isLoading: false,
      })
    }
  },

  fetchSenderIdDetail: async (id: string | number) => {
    set({ isLoading: true, error: null });

    try {
      // Fixed: Remove hardcoded ID and use proper endpoint structure
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/${id}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      // Parse JSON once, regardless of status
      const json = await response.json().catch(() => null);
      console.log("[senderIdDetail-store] response:", json);

      if (!response.ok) {
        // Handle the "not found" response specifically
        if (response.status === 404 || (json?.status === 'error' && json?.message === 'Sender Id detail not found')) {
          throw new Error('Sender ID not found');
        }
        const message = json?.message || "Failed to fetch sender ID detail";
        throw new Error(message);
      }

      // Accept either direct object or { data: {...} }
      const detailRaw: SenderIdDetail | any = json?.data || json;

      if (!detailRaw) {
        throw new Error('No data received from server');
      }

      // Normalize docs: API may return null, array, or object map like { cac: {...}, license: {...} }
      const docsRaw = detailRaw?.docs ?? null;
      let docsNormalized: Array<{
        name: string;
        path: string;
        mimetype: string;
        originalname?: string;
        filename?: string;
        size?: number;
        kind?: string;
      }> = [];

      if (Array.isArray(docsRaw)) {
        docsNormalized = docsRaw.map((d, index) => ({
          name: d?.name ?? d?.originalname ?? `Document ${index + 1}`,
          path: d?.path ?? "",
          mimetype: d?.mimetype ?? "application/pdf",
          originalname: d?.originalname,
          filename: d?.filename,
          size: d?.size,
          kind: d?.kind,
        }));
      } else if (docsRaw && typeof docsRaw === "object") {
        const keyToLabel: Record<string, string> = {
          cac: "CAC Certificate",
          license: "Business License",
          other: "Supporting Document",
          others: "Supporting Document",
        };

        docsNormalized = Object.entries(docsRaw).flatMap(([key, value]) => {
          const label = keyToLabel[key.toLowerCase()] ?? key;

          if (Array.isArray(value)) {
            return value
              .filter((v) => v && (v.path || v.filename || v.originalname))
              .map((v, index) => ({
                name: v?.name ?? v?.originalname ?? `${label} ${index + 1}`,
                path: v?.path ?? "",
                mimetype: v?.mimetype ?? "application/octet-stream",
                originalname: v?.originalname,
                filename: v?.filename,
                size: v?.size,
                kind: key,
              }));
          }

          if (
            value &&
            typeof value === "object" &&
            (
              (value as any)?.path ||
              (value as any)?.filename ||
              (value as any)?.originalname
            )
          ) {
            return [
              {
                name: (value as any)?.name ?? (value as any)?.originalname ?? label,
                path: (value as any)?.path ?? "",
                mimetype: (value as any)?.mimetype ?? "application/octet-stream",
                originalname: (value as any)?.originalname,
                filename: (value as any)?.filename,
                size: (value as any)?.size,
                kind: key,
              },
            ];
          }

          return [];
        });
      }

      const detail: SenderIdDetail = {
        ...detailRaw,
        docs: docsNormalized, // normalized docs for UI
      };

      set({ senderIdDetail: detail, isLoading: false });
    } catch (error) {
      console.error("[senderIdDetail-store] error:", error)
      set({
        error: error instanceof Error ? error.message : "Failed to fetch sender ID detail",
        isLoading: false,
      });
    }
  },

  validateSenderId: async (id: string | number, payload: ValidateSenderIdRequest) => {
    set({ isLoading: true, error: null })

    try {
      // Fixed: Remove hardcoded ID and use proper endpoint structure
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/senderId/requests/${id}/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })

      const json = await response.json().catch(() => null)
      console.log("[validateSenderId-store] response:", json)

      if (!response.ok) {
        const message = (json as any)?.message || (json as any)?.msg || "Failed to validate sender ID"
        throw new Error(message)
      }

      // Refresh detail after validation to get updated status
      await get().fetchSenderIdDetail(id)

      set({ isLoading: false })
    } catch (error) {
      console.error("[validateSenderId-store] error:", error)
      set({
        error: error instanceof Error ? error.message : "Failed to validate sender ID",
        isLoading: false,
      })
    }
  },

  clearError: () => set({ error: null }),
})