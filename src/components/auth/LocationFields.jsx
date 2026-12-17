"use client";

import { useEffect, useState } from "react";

const api = process.env.NEXT_PUBLIC_API_URL;

async function locations(path, signal) {
  const response = await fetch(api + "/api/locations/" + path, { signal });
  if (!response.ok) throw new Error();
  return response.json();
}

export default function LocationFields({ initialDistrict = "", initialUpazila = "", recipient = false }) {
  const [districts, setDistricts] = useState([]);
  const [district, setDistrict] = useState(initialDistrict);
  const [upazila, setUpazila] = useState(initialUpazila);
  const [upazilas, setUpazilas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    locations("districts", controller.signal).then(setDistricts).catch(() => {
      if (!controller.signal.aborted) setError("Districts could not be loaded. Reload to try again.");
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!district) return;
    const controller = new AbortController();
    locations("upazilas?districtId=" + encodeURIComponent(district), controller.signal).then((options) => {
      if (!controller.signal.aborted) setUpazilas(options);
    }).catch(() => {
      if (!controller.signal.aborted) setError("Upazilas could not be loaded. Select a district again.");
    });
    return () => controller.abort();
  }, [district]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="district" className="auth-label">{recipient ? "Recipient district" : "District"}</label>
          <select className="select auth-control" id="district" name="district" value={district} required
            onChange={(event) => {
              setUpazilas([]);
              setUpazila("");
              setError("");
              setDistrict(event.target.value);
            }}>
            <option value="">{!districts.length && !error ? "Loading districts…" : "Select district"}</option>
            {districts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="upazila" className="auth-label">{recipient ? "Recipient upazila" : "Upazila"}</label>
          <select className="select auth-control" id="upazila" name="upazila" value={upazila} required
            disabled={!district || !upazilas.length} onChange={(event) => setUpazila(event.target.value)}>
            <option value="">{district && !upazilas.length && !error ? "Loading upazilas…" : "Select upazila"}</option>
            {upazilas.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
      </div>
      {error && <p role="alert" className="auth-error">{error}</p>}
    </>
  );
}
