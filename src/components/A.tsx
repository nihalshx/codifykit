import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

/** One link component for the whole site: next/link for routes, new tab for other sites. */
export default function A({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (!href) return <a {...rest}>{children}</a>;
  if (href.startsWith("/")) return <Link href={href} {...rest}>{children}</Link>;
  if (/^https?:/.test(href)) return <a href={href} target="_blank" rel="noopener" {...rest}>{children}</a>;
  return <a href={href} {...rest}>{children}</a>;
}
