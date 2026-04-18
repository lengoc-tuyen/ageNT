import { ReactNode } from "react";

interface SplitLayoutProps {
  left: ReactNode;
  right: ReactNode;
}

export default function SplitLayout({ left, right }: SplitLayoutProps) {
  return (
    <div className="grid h-screen grid-cols-1 bg-slate-100 md:grid-cols-2">
      <section className="h-[50vh] border-b border-slate-200 bg-white md:h-screen md:border-b-0 md:border-r">
        {left}
      </section>
      <aside className="h-[50vh] bg-slate-50 md:h-screen">{right}</aside>
    </div>
  );
}
