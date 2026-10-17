import type { Role } from "@/lib/domain";

export type NavItem = { href: string; label: string };

export function navFor(role: Role): NavItem[] {
  if (role === "seller") {
    return [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/seller/cases", label: "My Cases" },
      { href: "/seller/cases/new", label: "Create Case" },
      { href: "/marketplace", label: "Listings" },
      { href: "/documents", label: "Documents" },
      { href: "/seller/auctions/auc-penthouse", label: "Auction Monitor" },
      { href: "/transactions", label: "Payments" },
      { href: "/messages", label: "Messages" },
      { href: "/reports", label: "Reports" },
      { href: "/settings", label: "Settings" },
    ];
  }
  if (role === "operator") {
    return [
      { href: "/dashboard", label: "Operations" },
      { href: "/auctions", label: "Auctions" },
      { href: "/properties", label: "Properties" },
      { href: "/kyc/APP-00458", label: "KYC & AML" },
      { href: "/compliance/prop-noc", label: "Compliance" },
      { href: "/transactions", label: "Settlements" },
      { href: "/refunds", label: "Refunds" },
      { href: "/registration/REG-2024-0187", label: "DLD Registration" },
      { href: "/reports", label: "Reports" },
      { href: "/settings/access", label: "Access & Integrations" },
      { href: "/safety", label: "Safety" },
      { href: "/settings", label: "Settings" },
    ];
  }
  return [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/marketplace", label: "Auction Marketplace" },
    { href: "/search", label: "Property Search" },
    { href: "/bids", label: "My Bids" },
    { href: "/watchlist", label: "Watchlist" },
    { href: "/transactions", label: "Transactions" },
    { href: "/documents", label: "Documents" },
    { href: "/messages", label: "Messages" },
    { href: "/support", label: "Help & Support" },
    { href: "/reports", label: "Market Insights" },
    { href: "/settings", label: "Settings" },
  ];
}

export const SCREEN_INDEX: { n: string; title: string; href: string; role: string }[] = [
  { n: "01", title: "Sign in, role and OTP", href: "/", role: "Public" },
  { n: "02", title: "Auction marketplace", href: "/marketplace", role: "Buyer" },
  { n: "03", title: "Property search", href: "/search", role: "Buyer" },
  { n: "04", title: "Bidder eligibility", href: "/auctions/auc-emirates/eligibility", role: "Buyer" },
  { n: "05", title: "Property details", href: "/properties/prop-marina", role: "Buyer" },
  { n: "06", title: "Participation deposit", href: "/auctions/auc-hills/deposit", role: "Buyer" },
  { n: "07", title: "Documents and verification", href: "/documents?property=prop-sunrise", role: "Operator" },
  { n: "08", title: "Auction terms and consent", href: "/auctions/auc-jumeirah/terms", role: "Operator" },
  { n: "09", title: "KYC and AML onboarding", href: "/kyc/APP-00458", role: "Operator" },
  { n: "10", title: "Provisional auction result", href: "/auctions/auc-sunset/result", role: "Operator" },
  { n: "11", title: "Live auction room", href: "/auctions/auc-waterfront/live", role: "Buyer" },
  { n: "12", title: "Purchase method", href: "/auctions/auc-marina/purchase", role: "Buyer" },
  { n: "13", title: "Confirm bid", href: "/auctions/auc-marina-views", role: "Buyer" },
  { n: "14", title: "Islamic financing disclosure", href: "/transactions/txn-hills/financing", role: "Buyer" },
  { n: "15", title: "Settlement and payment", href: "/transactions/txn-marina", role: "Buyer" },
  { n: "16", title: "Dispute and support", href: "/support", role: "Buyer" },
  { n: "17", title: "DLD registration tracker", href: "/registration/REG-2024-0187", role: "Operator" },
  { n: "18", title: "Seller cases", href: "/seller/cases", role: "Seller" },
  { n: "19", title: "Deposit refund", href: "/refunds/REF-2024-0017", role: "Operator" },
  { n: "20", title: "Create property case", href: "/seller/cases/new", role: "Seller" },
  { n: "21", title: "Case document hold", href: "/seller/cases/SA-2024-0187", role: "Seller" },
  { n: "22", title: "Ownership evidence", href: "/transactions/txn-palm/evidence", role: "Operator" },
  { n: "23", title: "Seller auction monitor", href: "/seller/auctions/auc-penthouse", role: "Seller" },
  { n: "24", title: "Valuation, NOC and disclosures", href: "/compliance/prop-noc", role: "Operator" },
  { n: "25", title: "Operations dashboard", href: "/ops", role: "Operator" },
  { n: "26", title: "AML review", href: "/aml/BID-0738", role: "Operator" },
  { n: "27", title: "Property compliance review", href: "/compliance/prop-screen26", role: "Operator" },
  { n: "28", title: "Auction audit and evidence", href: "/auctions/auc-audit/audit", role: "Operator" },
  { n: "29", title: "Auction configuration", href: "/auctions/auc-publish/publish", role: "Operator" },
  { n: "30", title: "Access roles and integrations", href: "/settings/access", role: "Operator" },
  { n: "31", title: "Safety and responsibility", href: "/safety", role: "All" },
  { n: "32", title: "Permit hold on documents", href: "/documents?property=prop-26", role: "Buyer" },
  { n: "33", title: "Role boundaries", href: "/settings/access#boundaries", role: "Operator" },
  { n: "34", title: "Publication blocked review", href: "/compliance/prop-26", role: "Operator" },
];
