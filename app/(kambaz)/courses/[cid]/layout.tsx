import Breadcrumb from "./Breadcrumb";
import CourseNavigation from "./CourseNavigation";

export default async function CoursesLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ cid: string }>;
}) {
  const { cid } = await params;
  return (
    <div id="wd-courses">
      <Breadcrumb cid={cid} />
      <hr className="my-3" />
      <div className="flex gap-6">
        <CourseNavigation cid={cid} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
