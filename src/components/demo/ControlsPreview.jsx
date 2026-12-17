"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import useEntrance from "@/hooks/useEntrance";

export default function ControlsPreview() {
  const [selected, setSelected] = useState(false);
  const panel = useEntrance();

  return (
    <div ref={panel} className="mt-5">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setSelected(true)}>Select</Button>
        <Button variant="outline" onClick={() => setSelected(false)}>Reset</Button>
        <Button disabled>Disabled</Button>
      </div>
      <p role="status" className="mt-4 text-sm text-secondary">
        {selected ? "Sample selected." : "No sample selected."}
      </p>
    </div>
  );
}
