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
          <div className="min-h-screen bg-canvas text-ink flex flex-col">
            <NavBar
              user={{
                name: session.user.name || session.user.email || "User",
                role,
              }}
            />
            <main className="min-w-0 flex-1">{children}</main>
          </div>
        ) : (
          <main className="min-h-screen bg-canvas text-ink">{children}</main>
        )}
      </body>
    </html>
  );
}
