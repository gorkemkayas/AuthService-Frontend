type Variant = "success" | "danger";

const styles: Record<Variant, string> = {
  success: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  danger: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
};

export default function Badge({
  variant,
  children,
}: {
  variant: Variant;
  children: React.ReactNode;
}) {
  return (
    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  );
}
