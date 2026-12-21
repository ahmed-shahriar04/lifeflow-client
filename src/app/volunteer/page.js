import { redirect } from "next/navigation";

export default function VolunteerEntryPage() {
  redirect("/login?workspace=volunteer");
}
