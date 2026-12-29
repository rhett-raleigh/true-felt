import type { Metadata } from "next";

export const metadata: Metadata = { title: "Play" };

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
