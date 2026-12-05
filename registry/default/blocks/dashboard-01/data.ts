/** Sample data. Replace with your own queries. */

export type Status = "ready" | "building" | "failed" | "queued";

export const stats = [
  { label: "Revenue", value: "$48,290", change: "+12.4%", up: true, series: [12, 14, 13, 17, 16, 19, 22, 21, 25, 27] },
  { label: "Active users", value: "3,842", change: "+4.1%", up: true, series: [30, 31, 29, 33, 34, 33, 36, 38, 37, 40] },
  { label: "Deployments", value: "1,206", change: "+18.0%", up: true, series: [8, 10, 9, 12, 15, 14, 18, 17, 21, 24] },
  { label: "Error rate", value: "0.42%", change: "-0.08%", up: false, series: [9, 8, 9, 7, 7, 6, 6, 5, 5, 4] },
];

export const deployments: { id: string; project: string; branch: string; status: Status; author: string; initials: string; time: string }[] = [
  { id: "dpl_8f2a", project: "marketing-site", branch: "main", status: "ready", author: "Maya Chen", initials: "MC", time: "2m ago" },
  { id: "dpl_7c19", project: "api-gateway", branch: "feat/rate-limits", status: "building", author: "Arjun Rao", initials: "AR", time: "6m ago" },
  { id: "dpl_6b44", project: "dashboard", branch: "main", status: "ready", author: "Lena Ortiz", initials: "LO", time: "18m ago" },
  { id: "dpl_5e02", project: "billing-worker", branch: "fix/retry", status: "failed", author: "Sam Patel", initials: "SP", time: "42m ago" },
  { id: "dpl_4d81", project: "docs", branch: "main", status: "queued", author: "Noah Kim", initials: "NK", time: "1h ago" },
  { id: "dpl_3a77", project: "marketing-site", branch: "copy/pricing", status: "ready", author: "Maya Chen", initials: "MC", time: "3h ago" },
];

export const navigation = [
  { label: "Overview", href: "#", active: true },
  { label: "Projects", href: "#" },
  { label: "Deployments", href: "#" },
  { label: "Analytics", href: "#" },
  { label: "Team", href: "#" },
  { label: "Settings", href: "#" },
];
