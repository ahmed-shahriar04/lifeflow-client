export function availableUserActions(user) {
  const actions = [];
  if (user.status === "active" && !user.isSelf) actions.push(["Block User", "status", "blocked"]);
  if (user.status === "blocked") actions.push(["Unblock User", "status", "active"]);
  if (user.role === "donor") actions.push(["Make Volunteer", "role", "volunteer"]);
  if (user.role === "donor" || user.role === "volunteer") actions.push(["Make Admin", "role", "admin"]);
  return actions;
}
