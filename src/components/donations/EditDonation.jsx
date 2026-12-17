"use client";

import useDonationData from "@/hooks/useDonationData";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import DonationForm from "./DonationForm";

export default function EditDonation({ id }) {
  const { data, error, loading } = useDonationData("/" + id);
  if (loading) return <LoadingSpinner label="Loading request" />;
  if (error) return <p role="alert" className="auth-error">{error}</p>;
  if (!data.actions.edit) return <p role="alert" className="auth-error">You cannot edit this request.</p>;
  return <DonationForm requester={data.requester} existing={data} />;
}
