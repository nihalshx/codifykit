import Dock from "@/components/Dock";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <main id="main">{children}</main>
      <Dock />
    </>
  );
}
