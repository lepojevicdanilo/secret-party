import ClubNavigation from "@/components/ClubNavigation";
import StaffGuard from "@/components/StaffGuard";
export default function ClubLayout({children}) {
  return <StaffGuard><div className="club-shell"><ClubNavigation/>{children}</div></StaffGuard>;
}
