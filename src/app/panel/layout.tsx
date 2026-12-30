import { installable } from "@/lib/pwa";

export const metadata = installable;

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return children;
}
