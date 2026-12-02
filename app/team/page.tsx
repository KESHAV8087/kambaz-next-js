import Link from "next/link";

const members = [{ name: "Keshav Girish Adkar", section: "CS 5610, Section 09" }];

const repositories = [
  { label: "Front end (Next.js)", href: "https://github.com/KESHAV8087/kambaz-next-js/tree/pazza" },
  { label: "Server (Node.js and Express)", href: "https://github.com/KESHAV8087/webdev-server/tree/pazza" },
];

export default function Team() {
  return (
    <main id="wd-team" className="min-h-screen">
      <header className="bg-black text-white px-6 py-4 flex items-center gap-3">
        <span className="text-red-600 font-bold text-xl">NEU</span>
        <Link href="/" className="font-semibold hover:underline">Kambaz Pazza</Link>
      </header>
      <div className="px-6 py-10 max-w-2xl space-y-8">
        <h1 className="text-3xl font-bold">Team</h1>
        <section>
          <h2 className="text-xl font-semibold mb-2">Members</h2>
          <ul id="wd-team-members" className="space-y-1">
            {members.map((m) => (
              <li key={m.name}>
                <span className="font-semibold">{m.name}</span>, {m.section}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">Repositories</h2>
          <ul id="wd-team-repositories" className="space-y-1">
            {repositories.map((r) => (
              <li key={r.href}>
                {r.label}:{" "}
                <a href={r.href} className="text-blue-700 underline break-all" target="_blank" rel="noreferrer">
                  {r.href}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">Notes</h2>
          <p className="text-gray-700">
            Pazza lives under each course: Dashboard, open a course, then Pazza. The course creator is
            the instructor; enrolled students are students. Details use the react-simple-wysiwyg rich
            text editor.
          </p>
        </section>
        <Link href="/account/signin" className="inline-block px-5 py-3 bg-red-600 text-white rounded font-semibold">
          Open Kambaz
        </Link>
      </div>
    </main>
  );
}
