const loginRoles = ["donor", "volunteer", "admin"];

export function workspaceCallback(next, role) {
  const destination = new URL(next, "https://lifeflow.invalid");
  destination.searchParams.set("workspace", role);
  return destination.pathname + destination.search;
}

export function requestedWorkspace(callback) {
  const url = typeof callback === "string" && URL.parse(callback, "https://lifeflow.invalid");
  const role = url && url.searchParams.get("workspace");
  return loginRoles.includes(role) ? role : undefined;
}
