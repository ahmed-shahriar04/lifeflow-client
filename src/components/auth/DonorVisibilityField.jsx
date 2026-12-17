export default function DonorVisibilityField({ initial = false }) {
  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-4">
      <label className="flex items-start gap-3 font-semibold">
        <input type="checkbox" name="donorSearchVisible" defaultChecked={initial}
          className="checkbox checkbox-primary shrink-0" aria-describedby="donor-visibility-help" />
        Show my profile in public donor search
      </label>
      <p id="donor-visibility-help" className="mt-2 text-sm text-secondary">
        This shares your display name, avatar, blood group, district, and upazila. Your email stays private in search.
        You can turn this off in My Profile.
      </p>
    </div>
  );
}
