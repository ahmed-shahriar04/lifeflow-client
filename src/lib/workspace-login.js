const mismatch = {
  VOLUNTEER_ACCESS_REQUIRED: "Your account does not currently have volunteer access. Please log in as a donor and apply through your dashboard.",
  USE_VOLUNTEER_LOGIN: "Your volunteer account is active. Select Volunteer to log in to your workspace.",
  WORKSPACE_MISMATCH: "This account does not have access to the selected workspace. Select the correct role and try again.",
};

export function workspaceMismatch(code) {
  return Object.hasOwn(mismatch, code) ? mismatch[code] : null;
}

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
