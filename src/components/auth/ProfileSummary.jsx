"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentProfile, updateCurrentProfile } from "@/lib/auth-client";
import { bloodGroups } from "@/lib/auth-input";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Button from "@/components/ui/Button";
import UserAvatar from "./UserAvatar";
import LocationFields from "./LocationFields";
import DonorVisibilityField from "./DonorVisibilityField";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];

function encodeAvatar(file) {
  if (!imageTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error("Choose a JPEG, PNG, or WebP image up to 2 MB.");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ type: file.type, data: String(reader.result).split(",")[1] });
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function Input({ name, label, value, editing = false, type = "text", inputRef }) {
  return (
    <div className="min-w-0">
      <label className="auth-label" htmlFor={"profile-" + name}>{label}</label>
      <input ref={inputRef} id={"profile-" + name} name={editing ? name : undefined} type={type}
        className="input auth-control" defaultValue={value ?? ""} readOnly={!editing}
        minLength={editing ? 2 : undefined} maxLength={editing ? 80 : undefined} required={editing} />
    </div>
  );
}

export default function ProfileSummary() {
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const saving = useRef(false);
  const editButton = useRef(null);
  const nameInput = useRef(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    let active = true;
    getCurrentProfile().then((profile) => {
      if (active) setResult({ profile });
    }).catch(() => {
      if (active) setResult({ error: true });
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (editing) nameInput.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      editButton.current?.focus();
    }
  }, [editing]);

  if (!result) return <LoadingSpinner label="Loading profile" />;
  if (result.error) return <p role="alert" className="auth-error">Unable to load your profile. Reload to try again.</p>;
  const profile = result.profile;

  function finishEditing() {
    restoreFocus.current = true;
    setEditing(false);
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    const form = new FormData(event.currentTarget);
    const { avatar, name, bloodGroup, district, upazila } = Object.fromEntries(form);
    if (!district || !upazila) {
      setError("Select a district and its upazila.");
      return;
    }
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const image = avatar?.size ? await encodeAvatar(avatar) : undefined;
      const updated = await updateCurrentProfile({
        name, bloodGroup, district, upazila, ...(image ? { avatar: image } : {}),
        ...(profile.role === "donor" ? { donorSearchVisible: form.get("donorSearchVisible") === "on" } : {}),
      });
      setResult({ profile: updated });
      setNotice("Profile saved.");
      finishEditing();
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <form key={editing ? "edit" : "view"} onSubmit={save} className="dashboard-card mx-auto max-w-3xl rounded-box border border-base-300 bg-base-200 p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar image={profile.image} name={profile.name} size={64} />
          <div className="min-w-0">
            <p className="break-words font-bold">{profile.name}</p>
            <p className="text-sm capitalize text-secondary">{profile.role} &middot; {profile.status}</p>
          </div>
        </div>
        {!editing && <button ref={editButton} type="button" className="btn btn-outline" onClick={() => {
          setNotice("");
          setEditing(true);
        }}>Edit</button>}
      </div>
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input name="name" label="Full name" value={profile.name} editing={editing} inputRef={nameInput} />
          <Input name="email" label="Email" type="email" value={profile.email} />
        </div>
        {editing ? <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="auth-label" htmlFor="profile-blood-group">Blood group</label>
              <select id="profile-blood-group" name="bloodGroup" defaultValue={profile.bloodGroup} className="select auth-control" required>
                {bloodGroups.map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label className="auth-label" htmlFor="profile-avatar">Replace avatar</label>
              <input id="profile-avatar" type="file" name="avatar" className="file-input auth-control"
                accept={imageTypes.join(",")} aria-describedby="profile-avatar-help" />
              <p id="profile-avatar-help" className="mt-1 text-xs text-secondary">JPEG, PNG, or WebP. Up to 2 MB.</p>
            </div>
          </div>
          <LocationFields initialDistrict={profile.district} initialUpazila={profile.upazila} />
          {profile.role === "donor" && <DonorVisibilityField initial={profile.donorSearchVisible} />}
        </> : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Input name="bloodGroup" label="Blood group" value={profile.bloodGroup} />
            <Input name="district" label="District" value={profile.districtName} />
            <Input name="upazila" label="Upazila" value={profile.upazilaName} />
          </div>
        )}
        {!editing && profile.role === "donor" && <p className="text-sm text-secondary">
          Public donor search: {profile.donorSearchVisible ? "Visible" : "Hidden"}. Visible profiles include your name,
          avatar, blood group, district, and upazila.
        </p>}
      </fieldset>
      {error && <p role="alert" className="auth-error mt-4">{error}</p>}
      {notice && <p role="status" className="mt-4 font-semibold">{notice}</p>}
      {editing && <div className="mt-5 flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>Save</Button>
        <Button variant="outline" disabled={busy} onClick={finishEditing}>Cancel</Button>
      </div>}
    </form>
  );
}
