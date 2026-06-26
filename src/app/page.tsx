import { redirect } from "next/navigation";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    error_code?: string;
    error_description?: string;
  }>;
}) {
  const params = await searchParams;

  if (params.error_description || params.error) {
    const message =
      params.error_code === "otp_expired"
        ? "Email confirmation link is invalid or expired. Please create the account again and open the newest email link."
        : (params.error_description ??
          params.error ??
          "Authentication link could not be verified.");

    redirect(`/login?message=${encodeURIComponent(message)}`);
  }

  redirect("/dashboard");
}
