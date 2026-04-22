import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Face Wash Fox Home",
  description: "Home dashboard",
};

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
