import type { ReactNode } from "react";
import { SiteIcon } from "@/components/site-icon";

export function EmptyState({ icon, title, description, children }: {
  icon: "book" | "bookmark" | "offline";
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><SiteIcon name={icon} /></span>
      <div role="status"><h2>{title}</h2><p>{description}</p></div>
      {children}
    </div>
  );
}
