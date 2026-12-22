"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentProfile, updateCurrentProfile } from "@/lib/auth-client";
import { bloodGroups } from "@/lib/auth-input";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Button from "@/components/ui/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera } from "@fortawesome/free-solid-svg-icons";
import { avatarSizeLimit, avatarTypes } from "./AvatarField";
import UserAvatar from "./UserAvatar";
import LocationFields from "./LocationFields";
import DonorVisibilityField from "./DonorVisibilityField";

const defaultCrop = { zoom: 1, horizontal: 50, vertical: 50 };

function encodeAvatar(file) {
  if (!file || !avatarTypes.includes(file.type) || file.size > avatarSizeLimit) {
    throw new Error("Choose a JPEG, PNG, or WebP image up to 1 MB.");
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
  const [bitmap, setBitmap] = useState(null);
  const [crop, setCrop] = useState(defaultCrop);
  const picker = useRef(null);
  const preview = useRef(null);
  const selection = useRef(0);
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

  useEffect(() => () => { bitmap?.close(); }, [bitmap]);
  useEffect(() => () => { selection.current += 1; }, []);

  useEffect(() => {
    if (!bitmap || !preview.current) return;
    const canvas = preview.current;
    const context = canvas.getContext("2d");
    const side = Math.min(bitmap.width, bitmap.height) / crop.zoom;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap,
      (bitmap.width - side) * crop.horizontal / 100,
      (bitmap.height - side) * crop.vertical / 100,
      side, side, 0, 0, canvas.width, canvas.height);
  }, [bitmap, crop]);

  async function chooseAvatar(event) {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    const request = ++selection.current;
    setError("");
    setNotice("");
    if (!file.size || file.size > avatarSizeLimit || !avatarTypes.includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image up to 1 MB.");
      return;
    }
    try {
      const image = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (request !== selection.current || saving.current) {
        image.close();
        return;
      }
      setCrop(defaultCrop);
      setBitmap(image);
      setEditing(true);
    } catch {
      if (request === selection.current) setError("The image could not be read. Choose another photo.");
    }
  }

  if (!result) return <LoadingSpinner label="Loading profile" />;
  if (result.error) return <p role="alert" className="auth-error">Unable to load your profile. Reload to try again.</p>;
  const profile = result.profile;

  function finishEditing() {
    selection.current += 1;
    setBitmap(null);
    restoreFocus.current = true;
    setEditing(false);
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    const form = new FormData(event.currentTarget);
    const { name, bloodGroup, district, upazila } = Object.fromEntries(form);
    if (!district || !upazila) {
      setError("Select a district and its upazila.");
      return;
    }
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const cropped = bitmap && await new Promise((resolve) => preview.current.toBlob(resolve, "image/webp", .88));
      const image = bitmap ? await encodeAvatar(cropped) : undefined;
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
          <button type="button" className="profile-avatar-picker" aria-label="Choose profile photo"
            disabled={busy} onClick={() => picker.current.click()}>
            {bitmap
              ? <canvas ref={preview} width="384" height="384" className="profile-avatar-preview" aria-label="Cropped photo preview" />
              : <UserAvatar image={profile.image} name={profile.name} size={64} />}
            <span className="profile-avatar-camera"><FontAwesomeIcon icon={faCamera} aria-hidden="true" /></span>
          </button>
          <input ref={picker} type="file" hidden accept={avatarTypes.join(",")} onChange={chooseAvatar} />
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
              <p className="auth-label">Profile photo</p>
              <Button variant="outline" onClick={() => picker.current.click()}>Choose photo</Button>
              <p className="mt-1 text-xs text-secondary">JPEG, PNG, or WebP. Up to 1 MB.</p>
            </div>
          </div>
          {bitmap && <fieldset className="grid gap-3 rounded-box bg-base-300/35 p-3 sm:grid-cols-3">
            <legend className="px-1 text-sm font-semibold">Crop profile photo</legend>
            {[
              ["zoom", "Zoom", 1, 3, .05],
              ["horizontal", "Horizontal position", 0, 100, 1],
              ["vertical", "Vertical position", 0, 100, 1],
            ].map(([key, label, min, max, step]) => (
              <label key={key} className="grid gap-2 text-sm">
                {label}
                <input className="w-full accent-primary" type="range" min={min} max={max} step={step} value={crop[key]}
                  onChange={(event) => setCrop({ ...crop, [key]: event.target.valueAsNumber })} />
              </label>
            ))}
          </fieldset>}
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
