import { redirect } from "next/navigation"
import api from "@/services/api"

async function verifyToken(token: string | null) {
  if (!token) return { success: false, msg: "No token provided" }

  try {
    const response = await api.post(`/account/verify`, { token })
    return response.data
  } catch (err: any) {
    console.error("Verification error:", err.response?.data?.message || err.message)
    return {
      success: false,
      msg: err.response?.data?.message || "Verification failed. Please try again.",
    }
  }
}

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: any
}) {
  const token = searchParams?.token ?? null
  const result = await verifyToken(token)

  if (result?.status == "success") {
    redirect("/verify-form")
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 text-center max-w-lg mx-auto">
      <h1 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">Verification Failed</h1>
      <p className="text-sm sm:text-base">{result.msg}</p>
    </div>
  )
}

