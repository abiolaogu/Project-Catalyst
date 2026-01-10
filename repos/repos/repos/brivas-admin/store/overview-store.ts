import type { StateCreator } from "zustand"
import type { OverviewMetrics, OverviewGraphData } from "../types/api"

export interface OverviewSlice {
  // State
  metrics: OverviewMetrics | null
  graphData: OverviewGraphData | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchOverview: () => Promise<void>
  fetchOverviewGraph: () => Promise<void>
  clearError: () => void
}

export const createOverviewSlice: StateCreator<OverviewSlice> = (set, get) => ({
  // Initial state
  metrics: null,
  graphData: null,
  isLoading: false,
  error: null,

  // Actions
  fetchOverview: async () => {
    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/overview`, {
        method: "GET",
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch overview metrics")
      }

      const data: OverviewMetrics = await response.json()
      set({ metrics: data, isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch overview",
        isLoading: false,
      })
    }
  },

  fetchOverviewGraph: async () => {
    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/overview/graph`, {
        method: "GET",
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch overview graph data")
      }

      const data: OverviewGraphData = await response.json()
      set({ graphData: data, isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch overview graph",
        isLoading: false,
      })
    }
  },

  clearError: () => set({ error: null }),
})
