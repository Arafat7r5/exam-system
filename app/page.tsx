import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-3xl mb-6">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Secure Exam Portal</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          This portal uses camera monitoring and security controls to ensure
          academic integrity during your exam.
        </p>
        <Link
          href="/permission"
          className="inline-block px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl transition-colors shadow-xl"
        >
          Start Exam →
        </Link>
        <p className="text-gray-600 text-xs mt-4">
          Camera &amp; microphone access will be required
        </p>
      </div>
    </main>
  );
}