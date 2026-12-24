import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "border-transparent bg-primary text-background hover:bg-primary/80",
  outline: "border-input bg-input/30 hover:bg-input/50",
};

/** A link that looks like a button. Square if it only has an icon. */
export function ButtonLink({
  variant = "outline",
  iconOnly = false,
  ...props
}: Omit<ComponentProps<"a">, "className"> & {
  variant?: keyof typeof VARIANTS;
  iconOnly?: boolean;
}) {
  return (
    <a
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px [&_svg]:size-4 [&_svg]:shrink-0 ${iconOnly ? "w-9" : "px-2.5"} ${VARIANTS[variant]}`}
      {...props}
    />
  );
}
