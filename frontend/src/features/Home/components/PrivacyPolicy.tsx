export default function PrivacyPolicy() {
  const h3 = "text-lg font-semibold text-white mb-1"
  return (
    <div className="w-full h-screen bg-[#080b10] text-zinc-400 pb-24 md:pb-0 overflow-y-auto minimal-scrollbar">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <img src="/logo.webp" alt="Logo" className="w-10 h-10" />
          <h1 className="text-xl font-bold text-white">MovieShare</h1>
        </div>

        <h2 className="text-2xl font-bold text-white mt-8 mb-4">Privacy Policy</h2>
        <h3 className={h3}>1. Data we collect</h3>
        <p className= "text-sm mb-5">Email, name, username and password (stored securely in our database, never in plain text), your Google ID if you use Google sign-in, your profile data, reviews, friends, chat messages, and your AI Discovery messages.</p>
        <h3 className={h3}>2. How we use and share it</h3>
        <p className= "text-sm mb-5">Only to run MovieShare: log you in, show your profile and reviews, deliver messages and recommend movies. We share only what each feature needs with Google (sign-in and 2FA emails), Google Gemini (AI answers) and TMDB (movie searches). We never sell your data or show ads.</p>
       <h3 className={h3}>3. Your rights</h3>
        <p className= "text-sm mb-5">You can edit your profile, favorites and reviews, and remove friends at any time.</p>
      </div>
    </div>
  );
}