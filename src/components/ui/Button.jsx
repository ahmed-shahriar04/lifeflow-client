import LoadingSpinner from "./LoadingSpinner";

export default function Button({ children, variant = "primary", loading = false,
  disabled = false, type = "button", ...props }) {
  return (
    <button {...props} type={type}
      className={variant === "outline" ? "btn btn-outline" : "btn btn-primary"}
      disabled={disabled || loading} aria-busy={loading || undefined}
      aria-label={loading ? "Loading" : props["aria-label"]}>
      {loading ? <LoadingSpinner /> : children}
    </button>
  );
}
