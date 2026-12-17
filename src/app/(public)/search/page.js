import DonorSearch from "@/components/donors/DonorSearch";

export const metadata = {
  title: "Find a Blood Donor",
  description: "Search for LifeFlow donors in Bangladesh by blood group, district, and upazila.",
};

export default function SearchPage() {
  return (
    <section className="public-container public-section donor-search-page">
      <div className="donor-search-screen">
        <h1 className="public-heading">Find a Blood Donor</h1>
        <p className="mt-3 max-w-2xl text-secondary">Search for registered donors who have chosen to share their profile in your selected area.</p>
      </div>
      <DonorSearch />
    </section>
  );
}
