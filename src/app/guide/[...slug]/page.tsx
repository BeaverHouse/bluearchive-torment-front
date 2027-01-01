import WikiDocPage from "./doc-page";

// The static build lists one placeholder; the page reads the real slug from the address.
export const generateStaticParams = () => [{ slug: ["_"] }];

export default function Page() {
  return <WikiDocPage />;
}
