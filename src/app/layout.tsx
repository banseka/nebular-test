import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { NavBar } from "@/components/nav/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nebula Job Immersion",
  description: "Nebula Job Immersion Program platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role as "STUDENT" | "COACH" | "ADMIN" | undefined;

  return (
    <html lang="en">
      <body>
        {session?.user && role ? (
          <div className="min-h-screen bg-paper text-ink md:flex">
            <NavBar
              user={{
                name: session.user.name || session.user.email || "User",
                role,
              }}
            />
            <div className="min-w-0 flex-1 md:pl-64">{children}</div>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
