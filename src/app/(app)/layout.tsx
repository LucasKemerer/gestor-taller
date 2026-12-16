import { Header } from "@/components/layout/header";
import { Nav } from "@/components/layout/nav";
import { Toaster } from "@/components/ui/sonner";
export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main className="min-h-screen overflow-x-hidden pb-24 lg:pb-6 lg:pl-24 xl:pr-24">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
      <Toaster className="text-center" position="top-center" />
      <Nav />
    </>
  );
}
