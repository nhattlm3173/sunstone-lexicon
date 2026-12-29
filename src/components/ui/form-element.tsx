import type { ComponentProps } from "react";

export function FormElement(props: ComponentProps<"form">) {
  return <form {...props} />;
}
