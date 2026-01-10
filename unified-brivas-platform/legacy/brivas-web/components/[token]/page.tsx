import { redirect } from "next/navigation";
import VerifyForm from "@/components/verify/VerifyForm";
import api from "@/services/api";

async function verifyToken(token: any) {
  try {
    const response = await api.post(`/account/verify?token=${token}`);
    return response.data;
  } catch (err: any) {
    console.error("Verification error:", err.response?.data?.message || err.message);
    return { success: false };
  }
}

export default async function VerifyPage({
  params,
}: {
  params: any ;
}) {
  try {
    const result = await verifyToken(params.token);

    if (result.success) {
      return <VerifyForm />;
    } else {
      return <div>Verification failed. Please try again.</div>;
    }
  } catch (error) {
    console.error("Error during verification:", error);
    return redirect("/error");
  }
}

