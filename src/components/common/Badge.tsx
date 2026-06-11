type Variant = "success" | "danger";

const cls: Record<Variant, string> = {
  success: "kayas-badge kayas-badge-success",
  danger: "kayas-badge kayas-badge-danger",
};

export default function Badge({
  variant,
  children,
}: {
  variant: Variant;
  children: React.ReactNode;
}) {
  return (
    <span className={cls[variant]}>
      {children}
    </span>
  );
}
