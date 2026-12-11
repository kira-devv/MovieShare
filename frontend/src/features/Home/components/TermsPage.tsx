export default function TermsPage() {
  const h3 = "text-lg font-semibold text-white mb-1"
  return (
    <div className="w-full h-screen bg-[#080b10] text-zinc-400 pb-24 md:pb-0 overflow-y-auto minimal-scrollbar">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <img src="/logo.webp" alt="Logo" className="w-10 h-10" />
          <h1 className="text-xl font-bold text-white">MovieShare</h1>
        </div>
        <h2 className="text-2xl font-bold text-white mt-8 mb-4">Terms of Service</h2>
        <h3 className={h3}>1. Your account</h3>
        <p className= "text-sm mb-5">MovieShare is a student project (42 / 1337) to discover, review and talk about movies. You can sign up with email and password or with Google. Keep your password private; you can also enable two-factor authentication (code sent by email) from the settings profile.</p>
        <h3 className={h3}>2. Your content</h3>
        <p className= "text-sm mb-5">Your reviews, ratings and profile (username, name, bio, pictures, favorites) are visible to other users. Chat messages are only visible to you and your friend.</p>
        <h3 className={h3}>3. Rules</h3>
        <p className= "text-sm mb-5">Be respectful. No hateful, illegal or sexual content, no fake reviews or spam, and no attempts to access other accounts.</p>
        <h3 className={h3}>4. AI and movie data</h3>
        <p className= "text-sm mb-5">AI Discovery answers come from Google Gemini and may be wrong. Movie data comes from TMDB; this product uses the TMDB API but is not endorsed or certified by TMDB. MovieShare is provided "as is" and may change at any time.</p>

      </div>
    </div>
  );
}
