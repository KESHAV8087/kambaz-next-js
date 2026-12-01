import KambazNavigation from "./KambazNavigation";
import Session from "./Session";

export default function KambazLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="wd-kambaz" className="flex min-h-screen">
      <KambazNavigation />
      <div className="flex-1 p-6 min-w-0">
        <Session>{children}</Session>
      </div>
    </div>
  );
}
