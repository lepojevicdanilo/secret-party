import ClubNavigation from "@/components/ClubNavigation";

export default function ClubLayout({ children }) {
  return <div className="club-shell"><ClubNavigation />{children}</div>;
}
