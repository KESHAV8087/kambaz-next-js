import AccountNavigation from "./AccountNavigation";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="wd-account-screen" className="flex gap-6">
      <AccountNavigation />
      <div className="flex-1 max-w-sm">{children}</div>
    </div>
  );
}
