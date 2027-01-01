import StudentDetailPage from "./student-page";

// The static build lists one placeholder; the page reads the real id from the address.
export const generateStaticParams = () => [{ id: "_" }];

export default function Page() {
  return <StudentDetailPage />;
}
