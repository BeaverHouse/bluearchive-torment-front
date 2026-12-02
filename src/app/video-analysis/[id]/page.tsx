import { Suspense } from "react";
import VideoDetailPage from "./video-page";

// The static build lists one placeholder; the page reads the real id from the address.
export const generateStaticParams = () => [{ id: "_" }];

export default function Page() {
  // The page reads the address's query, which a prerendered page has only in the browser.
  return (
    <Suspense>
      <VideoDetailPage />
    </Suspense>
  );
}
