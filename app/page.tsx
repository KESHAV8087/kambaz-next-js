import Link from "next/link";

// Project landing page. Kambaz itself starts at Sign in.
export default function Landing() {
  return (
    <main id="wd-landing" className="min-h-screen flex flex-col">
      <header className="bg-black text-white px-6 py-4 flex items-center gap-3">
        <span className="text-red-600 font-bold text-xl">NEU</span>
        <span className="font-semibold">Kambaz</span>
      </header>
      <section className="flex-1 px-6 py-16 max-w-2xl">
        <h1 className="text-4xl font-bold mb-4">Kambaz Quizzes</h1>
        <p className="text-lg text-gray-700 mb-8">
          A quizzes section for Kambaz, the CS 5610 learning management system. Faculty create,
          edit, preview, and publish quizzes with multiple choice, true or false, and fill in the
          blank questions. Students take published quizzes and review their last attempt.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link id="wd-landing-open-kambaz" href="/account/signin"
            className="px-5 py-3 bg-red-600 text-white rounded font-semibold">
            Open Kambaz
          </Link>
          <Link id="wd-landing-team" href="/team"
            className="px-5 py-3 border border-gray-400 rounded font-semibold">
            Team and repositories
          </Link>
        </div>
      </section>
    </main>
  );
}
