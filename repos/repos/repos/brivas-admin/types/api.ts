// API Response Types
export interface ApiResponse<T = any> {
  status?: "success" | "error"
  msg?: string
  data?: T
  stack?: string
  // token?: string
}

// Auth Types
export interface LoginCredentials {
  email: string
  password: string
}

export interface CreateAdminRequest {
  email: string
  password: string
  name: string | any
}

// Overview Types
export interface OverviewMetrics {
  pending_senderID: {
    actual: number
    today: number
  }
  registered_users: {
    actual: number
    today: number
  }
  blacklist: {
    actual: number
    today: number
  }
}

export interface ServiceMetrics {
  success: number
  fail: number
}

export interface OverviewGraphData {
  "bulk-sms": ServiceMetrics
  "sms-otp": ServiceMetrics
  "flash-call": ServiceMetrics
  sms: ServiceMetrics
}

// User Types
export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  country_code: string | null
  phone_number: string | null
  business: string | null
  // Optional fields returned by some endpoints
  reg_time?: string
  is_blacklist?: boolean
}

export interface UsersResponse {
  data: User[]
  // Optional pagination metadata
  page?: number
  total?: number
  per_page?: number
  total_pages?: number
}

export interface UserMetrics {
  api_usage: OverviewGraphData
  total_api_calls: number
  avg_calls_per_product: number
}

export interface UserSenderIdOverview {
  pending: number
  approved: number
  denied: number
}

export interface CreateUserRequest {
  first_name: string
  last_name: string
  email: string
  username: string
  phone_number: string
  country_code: string
}

// Sender ID Types
export interface SenderIdDocument {
  name: string
  path: string
  mimetype: string
  originalname?: string
  filename?: string
  size?: number
  kind?: string
}

export interface SenderIdRequest {
  sender_id: string
  status: "pending" | "approved" | "denied"
  docs: SenderIdDocument[]
  id: string
  "account.first_name": string
  "account.last_name": string
  "account.business": string | null
}

// Sender ID Detail - flexible shape for detail endpoint
export interface SenderIdDetail {
  id: string | number
  sender_id?: string
  sender?: string
  status: string
  type?: string
  docs?: SenderIdDocument[]
  account?: {
    first_name?: string
    last_name?: string
    business?: string | null
  }
  "account.first_name"?: string
  "account.last_name"?: string
  "account.business"?: string | null
}

export interface ValidateSenderIdRequest {
  approved: boolean
  reason?: string
}

// Sender ID Metrics (normalized shape)
export interface SenderIdMetrics {
  pending: number
  approved: number
  denied: number
}

// Transaction Types
export interface ForwardTransactionRequest {
  from: string
  to: string
  accountId: string
}

// Dashboard Types
export interface TopMetrics {
  total: number
  active: number
  resellerCount: number
  senderId: number
}

export interface ServiceUsageMetric {
  name: string
  percentage: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  color: string
  // ... other properties
}

