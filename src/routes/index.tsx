import { createFileRoute, Link } from "@tanstack/react-router";

// No head() here: the home route inherits its meta from __root.tsx and ships no
// og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  component: Index,
});

// The phone app is the product; this site only hosts its API and the pages the app links to.
function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0F2A43] px-6 text-white">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">SEÇ Atlas</h1>
        <p className="mt-3 text-base text-white/75">İSG ve SEÇ süreçlerinin dijital atlası</p>
        <p className="mt-6 text-sm text-white/75">Hizmetlerimizi incelemek ve sipariş vermek için mobil uygulamamızı kullanın.</p>
        <Link to="/privacy" className="mt-6 inline-block text-sm font-semibold text-[#34D399] underline underline-offset-4">
          Gizlilik politikası
        </Link>
      </div>
    </main>
  );
}
