"use client";
import Editor from "react-simple-wysiwyg";

// Rich text editor (react-simple-wysiwyg). Produces HTML.
export default function RichEditor({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
}) {
  return (
    <div id={id} className="bg-white [&_.rsw-ce]:min-h-36 [&_.rsw-ce_ul]:list-disc [&_.rsw-ce_ul]:pl-6 [&_.rsw-ce_ol]:list-decimal [&_.rsw-ce_ol]:pl-6">
      <Editor value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
