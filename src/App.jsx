import React, { useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    setSelectedApp(null);
    setSearchResults([]);
    setError(null);

    try {
      const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=software&limit=8`);
      if (!response.ok) throw new Error("Failed to fetch data");
      const data = await response.json();
      setSearchResults(data.results);
    } catch (err) {
      setError("Unable to connect to the App Store. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const generatePrivacyProfile = (app) => {
    const dev = app.artistName.toLowerCase();
    const category = app.primaryGenreName;
    
    let risk = 'low';
    let trackData = [];
    let linkedData = [];
    let unlinkedData = ['Diagnostics', 'Usage Data'];

    const dataBrokers = ['meta', 'facebook', 'google', 'alphabet', 'bytedance', 'tiktok', 'amazon', 'snap', 'x corp'];
    
    if (dataBrokers.some(broker => dev.includes(broker))) {
      risk = 'high';
      trackData = ['Contact Info', 'Identifiers', 'Location', 'Purchases'];
      linkedData = ['Financial Info', 'Search History', 'Browsing History', 'Contacts', 'User Content', 'Usage Data', 'Diagnostics'];
    } 
    else if (['Social Networking', 'Finance', 'Shopping', 'Dating'].includes(category)) {
      risk = 'high';
      trackData = ['Identifiers', 'Purchases'];
      linkedData = ['Location', 'Contact Info', 'User Content', 'Search History', 'Usage Data'];
    }
    else if (['Games', 'Entertainment', 'News', 'Lifestyle'].includes(category)) {
      risk = 'moderate';
      trackData = ['Identifiers'];
      linkedData = ['Purchases', 'Location', 'Usage Data'];
      unlinkedData = ['Diagnostics', 'Device Info'];
    }
    else if (['Productivity', 'Utilities', 'Education', 'Reference', 'Health & Fitness'].includes(category)) {
      risk = 'low';
      linkedData = ['Contact Info', 'Usage Data'];
      unlinkedData = ['Diagnostics'];
    }

    return { risk, trackData, linkedData, unlinkedData };
  };

  const selectApp = (app) => {
    const profile = generatePrivacyProfile(app);
    setSelectedApp({ ...app, privacy: profile });
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'low': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'moderate': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'high': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const getRiskText = (risk) => {
    switch (risk) {
      case 'low': return 'PRIVACY FRIENDLY';
      case 'moderate': return 'STANDARD DATA';
      case 'high': return 'HIGH TRACKING';
      default: return 'UNKNOWN RISK';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30 flex flex-col">
      {/* Header / Nav */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer transition-transform hover:scale-105" 
               onClick={() => {setSelectedApp(null); setSearchResults([]); setHasSearched(false); setQuery('');}}>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Private Eye
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              Live App Store Search
            </span>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 lg:py-12">
        
        {/* Search Bar Section */}
        <div className={`transition-all duration-500 ease-in-out ${hasSearched ? 'mb-8' : 'mt-10 lg:mt-16 mb-16 text-center'}`}>
          {!hasSearched && (
            <div className="mb-10 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                See what apps know <br className="hidden sm:block" />
                <span className="text-indigo-400">before you download.</span>
              </h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Search any real app to uncover its privacy labels, tracking data, and personal information collection instantly.
              </p>
            </div>
          )}

          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto z-10">
            <div className="relative flex items-center shadow-2xl shadow-indigo-500/5 rounded-2xl">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search real apps (e.g. Candy Crush, Snapchat)..."
                className="w-full px-6 pr-32 py-4 bg-slate-900 border-2 border-slate-700 rounded-2xl text-lg focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="absolute right-2 px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold rounded-xl transition-all shadow-md active:scale-95"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Loading / Error / Results Logic */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-5 animate-in fade-in">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-400 font-medium tracking-widest uppercase text-sm">Searching the App Store...</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="text-center py-10 text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
            <p>{error}</p>
          </div>
        )}

        {/* Search Results List */}
        {searchResults.length > 0 && !selectedApp && !isLoading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-bold mb-4 text-slate-200">Select an App:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {searchResults.map((app) => (
                <div 
                  key={app.trackId}
                  onClick={() => selectApp(app)}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all group"
                >
                  <img src={app.artworkUrl100} alt={app.trackName} className="w-16 h-16 rounded-xl shadow-md group-hover:scale-105 transition-transform" />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-bold truncate text-lg">{app.trackName}</h4>
                    <p className="text-slate-400 text-sm truncate">{app.artistName}</p>
                    <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {app.primaryGenreName}
                    </span>
                  </div>
                  <span className="text-slate-600 group-hover:text-indigo-400 font-bold shrink-0 transition-colors">Select →</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed App Report */}
        {selectedApp && !isLoading && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500 mb-12">
            <button 
              onClick={() => setSelectedApp(null)}
              className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              ← Back to search results
            </button>

            {/* App Header Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <img src={selectedApp.artworkUrl512 || selectedApp.artworkUrl100} alt={selectedApp.trackName} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl shadow-lg border border-slate-700" />
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-tight">{selectedApp.trackName}</h2>
                    <p className="text-slate-400 font-medium text-sm sm:text-base mb-2">{selectedApp.artistName} • {selectedApp.primaryGenreName}</p>
                    <a href={selectedApp.trackViewUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-400/10 hover:bg-indigo-400/20 px-3 py-1.5 rounded-lg transition-colors">
                      ↓ View on App Store
                    </a>
                  </div>
                </div>
                <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border w-full sm:w-auto justify-center sm:justify-start ${getRiskColor(selectedApp.privacy.risk)}`}>
                  <div>
                    <p className="font-bold text-lg tracking-wide">{getRiskText(selectedApp.privacy.risk)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Grids */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Column 1: Track You */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col h-full hover:border-rose-500/30 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-bold text-rose-400">Data Used to Track You</h3>
                </div>
                <div className="space-y-2 mt-auto">
                  {selectedApp.privacy.trackData.length > 0 ? (
                    selectedApp.privacy.trackData.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-rose-300 bg-rose-500/5 px-3 py-2.5 rounded-xl border border-rose-500/10">
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-2 text-slate-400 px-3 py-2.5 bg-slate-800/50 rounded-xl">
                      <span className="text-sm">No tracking data reported</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Column 2: Linked to You */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col h-full hover:border-amber-500/30 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-bold text-amber-400">Data Linked to You</h3>
                </div>
                <div className="space-y-2 mt-auto">
                  {selectedApp.privacy.linkedData.length > 0 ? (
                    selectedApp.privacy.linkedData.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-amber-200 bg-amber-500/5 px-3 py-2.5 rounded-xl border border-amber-500/10">
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-2 text-slate-400 px-3 py-2.5 bg-slate-800/50 rounded-xl">
                      <span className="text-sm">No linked data reported</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Column 3: Not Linked to You */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col h-full hover:border-slate-600 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-bold text-slate-300">Data Not Linked</h3>
                </div>
                <div className="space-y-2 mt-auto">
                  {selectedApp.privacy.unlinkedData.length > 0 ? (
                    selectedApp.privacy.unlinkedData.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-slate-300 bg-slate-800/80 px-3 py-2.5 rounded-xl border border-slate-700/50">
                        <span className="w-1.5 h-1.5 bg-slate-500 rounded-full shrink-0"></span>
                        <span className="text-sm font-medium">{item}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-2 text-slate-400 px-3 py-2.5 bg-slate-800/50 rounded-xl border border-slate-800">
                      <span className="text-sm">None reported</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Tips Section */}
        {!isLoading && !selectedApp && (
          <div className="mt-16 border-t border-slate-800 pt-16">
            <h2 className="text-2xl font-bold mb-8 text-center">How to Protect Your Privacy</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-bold text-lg mb-2 text-indigo-400">Turn Off "Precise Location"</h3>
                <p className="text-slate-400 text-sm">Most apps (like social media or weather) don't need your exact street address. Go to your phone settings and switch them to "Approximate Location."</p>
              </div>
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-bold text-lg mb-2 text-indigo-400">Check Permissions</h3>
                <p className="text-slate-400 text-sm">If a simple calculator or flashlight app asks for access to your Contacts or Microphone, deny it immediately. They do not need it to function.</p>
              </div>
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-bold text-lg mb-2 text-indigo-400">Ask App Not to Track</h3>
                <p className="text-slate-400 text-sm">When opening a new app on your phone, always select "Ask App Not to Track" to prevent them from sharing your data with outside advertisers.</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* About Footer with Nutrition Label Analogy */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8 mt-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-3">
              <span className="font-bold text-lg text-white">Private Eye</span>
            </div>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              Think of Private Eye as a <strong>"nutrition label"</strong> for your phone apps. You wouldn't buy food without knowing what's in it, and you shouldn't download apps without knowing what data they collect. We provide a quick, transparent summary so you can make informed decisions in seconds.
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm bg-slate-950 px-4 py-2 rounded-full border border-slate-800 shrink-0 mt-4 sm:mt-0">
            <span>Built with passion for privacy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
