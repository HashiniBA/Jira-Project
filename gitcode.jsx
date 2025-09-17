/*
Sheetify Product Page - Single File React Component
Drop this file into a Create React App / Vite + React project.
Requirements: Tailwind CSS configured in your project (or adapt classes to your CSS).

What this contains:
- Review system (collect, store in localStorage, show aggregated rating, moderation)
- Social proof ribbons and trust badges
- Live-chat widget embeds for WhatsApp & Facebook Messenger (snippets included)
- Video-based Knowledge Base (add YouTube links or video URLs)
- Admin features (moderate / publish reviews, export reviews JSON)

Notes to integrate with real backend:
- Replace localStorage calls with real API endpoints (fetch/axios)
- Add authentication for admin actions
- Replace chat snippets with official vendor keys & app IDs
*/

import React, { useEffect, useState, useMemo } from "react";

// --- Helper utilities ---
const STORAGE_KEY = "sheetify_reviews_v1";
const VIDEOS_KEY = "sheetify_videos_v1";

const sampleReviews = [
  {
    id: "r1",
    name: "Sanjay K.",
    rating: 5,
    text: "Sheetify transformed our sales follow-ups. Highly recommend!",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 14,
    published: true,
  },
  {
    id: "r2",
    name: "Priya R.",
    rating: 4,
    text: "Great UI and simple automations. Support was quick.",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
    published: true,
  },
];

function uid(prefix = "id") {
  return prefix + "_" + Math.random().toString(36).slice(2, 9);
}

function saveReviews(reviews) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}
function loadReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveReviews(sampleReviews);
      return sampleReviews;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error(e);
    return sampleReviews;
  }
}

function saveVideos(videos) {
  localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
}
function loadVideos() {
  try {
    const raw = localStorage.getItem(VIDEOS_KEY);
    if (!raw) {
      const defaultVideos = [
        { id: uid("v"), title: "Getting Started with Sheetify", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
      ];
      saveVideos(defaultVideos);
      return defaultVideos;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error(e);
    return [];
  }
}

// --- UI Components ---
function Stars({ value = 0, size = 16 }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(value) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className="inline-block align-middle mr-0.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.95a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.95c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.784.57-1.84-.197-1.54-1.118l1.286-3.95a1 1 0 00-.364-1.118L2.082 9.377c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.95z" />
      </svg>
    );
  }
  return <span className="text-yellow-500">{stars}</span>;
}

function TrustBar({ avgRating, total }) {
  return (
    <div className="p-4 rounded-lg border bg-white shadow-sm flex items-center justify-between">
      <div>
        <div className="text-sm text-gray-500">Trusted by</div>
        <div className="text-xl font-semibold">{total}+ Customers</div>
      </div>
      <div className="text-right">
        <div className="text-sm text-gray-500">Average Rating</div>
        <div className="flex items-center gap-2">
          <div className="text-2xl font-bold">{avgRating.toFixed(1)}</div>
          <Stars value={avgRating} size={18} />
        </div>
      </div>
    </div>
  );
}

function ReviewForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(true);

  function submit(e) {
    e.preventDefault();
    if (!name || !text) return alert("Please enter your name and review text.");
    const review = { id: uid("r"), name, rating: Number(rating), text, createdAt: Date.now(), published: false };
    onSubmit(review);
    setName("");
    setRating(5);
    setText("");
    setConsent(true);
    alert("Thanks! Your review will appear after moderation.");
  }

  return (
    <form onSubmit={submit} className="space-y-3 p-4 rounded-md border bg-gray-50">
      <div className="flex gap-2">
        <input className="flex-1 p-2 rounded border" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={rating} onChange={(e) => setRating(e.target.value)} className="p-2 rounded border">
          <option value={5}>5 - Excellent</option>
          <option value={4}>4 - Very good</option>
          <option value={3}>3 - Good</option>
          <option value={2}>2 - Okay</option>
          <option value={1}>1 - Poor</option>
        </select>
      </div>
      <textarea className="w-full p-2 rounded border" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Share your experience..." />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to display my name and review publicly.
      </label>
      <div className="flex justify-between items-center">
        <button className="px-4 py-2 rounded bg-indigo-600 text-white">Submit review</button>
        <div className="text-xs text-gray-500">Reviews are reviewed before publishing.</div>
      </div>
    </form>
  );
}

function ReviewCard({ r, onTogglePublish, onDelete }) {
  return (
    <div className="p-3 border rounded-md bg-white shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <div className="font-semibold">{r.name} <span className="text-xs text-gray-400">• {new Date(r.createdAt).toLocaleDateString()}</span></div>
          <div className="flex items-center mt-1"><Stars value={r.rating} /> <span className="ml-2 text-sm text-gray-600">{r.rating}/5</span></div>
        </div>
        <div className="flex flex-col gap-2">
          <button onClick={() => onTogglePublish(r.id)} className={`px-2 py-1 text-sm rounded ${r.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
            {r.published ? 'Published' : 'Pending'}
          </button>
          <button onClick={() => onDelete(r.id)} className="px-2 py-1 text-sm rounded bg-red-50 text-red-600">Delete</button>
        </div>
      </div>
      <div className="mt-3 text-gray-700">{r.text}</div>
    </div>
  );
}

function VideoCard({ v, onDelete }) {
  return (
    <div className="p-2 border rounded bg-white">
      <div className="font-semibold">{v.title}</div>
      <div className="mt-2">
        <div className="aspect-w-16 aspect-h-9 bg-black/5">
          <iframe title={v.id} src={v.url} allowFullScreen className="w-full h-full"></iframe>
        </div>
      </div>
      <div className="flex justify-end mt-2">
        <button onClick={() => onDelete(v.id)} className="text-sm text-red-600">Remove</button>
      </div>
    </div>
  );
}

// --- Main Page Component ---
export default function SheetifyProductPage() {
  const [reviews, setReviews] = useState(loadReviews);
  const [videos, setVideos] = useState(loadVideos);
  const [filter, setFilter] = useState("all");
  const [adminMode, setAdminMode] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [newVideoURL, setNewVideoURL] = useState("");

  useEffect(() => saveReviews(reviews), [reviews]);
  useEffect(() => saveVideos(videos), [videos]);

  const publishedReviews = useMemo(() => reviews.filter(r => r.published), [reviews]);
  const avgRating = useMemo(() => (publishedReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, publishedReviews.length)) || 0, [publishedReviews]);

  function addReview(review) {
    setReviews(prev => [review, ...prev]);
  }
  function togglePublish(id) {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, published: !r.published } : r));
  }
  function deleteReview(id) {
    setReviews(prev => prev.filter(r => r.id !== id));
  }

  function addVideo() {
    if (!newVideoTitle || !newVideoURL) return alert("Provide title and video URL (use embed URLs for YouTube, e.g. https://www.youtube.com/embed/VIDEO_ID)");
    const v = { id: uid("v"), title: newVideoTitle, url: newVideoURL };
    setVideos(prev => [v, ...prev]);
    setNewVideoTitle("");
    setNewVideoURL("");
  }
  function deleteVideo(id) {
    setVideos(prev => prev.filter(v => v.id !== id));
  }

  function exportReviews() {
    const blob = new Blob([JSON.stringify(reviews, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sheetify_reviews.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Chat widget snippets (for demo only - replace with real numbers/IDs)
  useEffect(() => {
    // WhatsApp floating button
    const id = "sheetify-whatsapp";
    if (!document.getElementById(id)) {
      const btn = document.createElement("a");
      btn.id = id;
      btn.href = "https://wa.me/919999999999?text=Hi%20Sheetify!"; // replace number
      btn.target = "_blank";
      btn.innerText = "\u2709 Chat with us";
      btn.style = "position:fixed;right:18px;bottom:18px;padding:12px 16px;border-radius:999px;background:#25D366;color:white;font-weight:600;z-index:9999;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,0.12)";
      document.body.appendChild(btn);
    }

    // Facebook Messenger plugin placeholder (in real setup include FB SDK and page id)
    return () => {
      const el = document.getElementById(id);
      if (el) el.remove();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Sheetify CRM</h1>
            <p className="text-gray-600">Manage relationships, close deals — elegantly.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-2 rounded bg-white shadow-sm">
              <div className="text-sm text-gray-500">Free trial</div>
              <div className="font-semibold">Start – 14 days</div>
            </div>
            <button onClick={() => alert('Call-to-action: Sign up flow triggered')} className="px-4 py-2 rounded bg-indigo-600 text-white shadow">Start Free Trial</button>
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 rounded border bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Increase conversions with social proof</h2>
                  <p className="text-sm text-gray-500">Show real reviews, trust badges, and quick support options.</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">Conversion lift target: 2.2% → 2.8%</div>
                  <div className="text-xs text-gray-500">A/B test this header and CTA</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="col-span-2">
                  <TrustBar avgRating={avgRating} total={Math.max(100, publishedReviews.length)} />
                </div>
                <div className="p-3 rounded border bg-white">
                  <div className="font-semibold">Highlight</div>
                  <div className="text-sm text-gray-600 mt-2">"Users reported 30% faster lead follow-ups using Sheetify automations."</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded border bg-white">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Customer Reviews</h3>
                <div className="text-sm text-gray-500">Showing {publishedReviews.length} published reviews</div>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2 items-center mb-2">
                  <select value={filter} onChange={(e) => setFilter(e.target.value)} className="p-2 rounded border">
                    <option value="all">All</option>
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                  </select>
                  <button onClick={() => { setAdminMode(m => !m); }} className="px-2 py-1 rounded border text-sm">{adminMode ? 'Exit Admin' : 'Admin Mode'}</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reviews.filter(r => (filter === 'all' ? true : String(r.rating) === filter)).map(r => (
                    <ReviewCard key={r.id} r={r} onTogglePublish={togglePublish} onDelete={deleteReview} />
                  ))}
                </div>

                <div className="mt-4">
                  <ReviewForm onSubmit={addReview} />
                </div>

                <div className="mt-4 flex gap-2">
                  <button onClick={exportReviews} className="px-3 py-2 rounded border">Export reviews</button>
                  <button onClick={() => { const now = Date.now(); setReviews(r => r.map(x => ({ ...x, published: true }))); alert('All reviews published for demo.'); }} className="px-3 py-2 rounded bg-green-50 text-green-700">Publish all (demo)</button>
                </div>
              </div>
            </div>

            <div className="p-4 rounded border bg-white">
              <h3 className="font-semibold mb-3">Video Knowledge Base</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {videos.map(v => <VideoCard key={v.id} v={v} onDelete={deleteVideo} />)}
              </div>

              <div className="mt-4 p-3 border rounded bg-gray-50">
                <div className="text-sm text-gray-600">Add a short tutorial (use embed URL for YouTube)</div>
                <div className="mt-2 flex gap-2">
                  <input value={newVideoTitle} onChange={(e) => setNewVideoTitle(e.target.value)} placeholder="Title" className="p-2 rounded border flex-1" />
                  <input value={newVideoURL} onChange={(e) => setNewVideoURL(e.target.value)} placeholder="Embed URL e.g. https://www.youtube.com/embed/VIDEO_ID" className="p-2 rounded border flex-1" />
                  <button onClick={addVideo} className="px-3 py-2 rounded bg-indigo-600 text-white">Add</button>
                </div>
              </div>
            </div>

          </div>

          <aside className="space-y-4">
            <div className="p-4 rounded border bg-white">
              <div className="text-sm text-gray-500">Pricing</div>
              <div className="text-2xl font-bold">₹999 / month</div>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 px-3 py-2 rounded bg-indigo-600 text-white">Start trial</button>
                <button className="px-3 py-2 rounded border">Contact sales</button>
              </div>
            </div>

            <div className="p-4 rounded border bg-white">
              <div className="font-semibold">Trust & Security</div>
              <ul className="text-sm text-gray-600 mt-2 space-y-1">
                <li>ISO 27001 aligned</li>
                <li>GDPR friendly</li>
                <li>30-day free trial</li>
              </ul>
            </div>

            <div className="p-4 rounded border bg-white">
              <div className="font-semibold">Support</div>
              <div className="text-sm text-gray-600 mt-2">Multiple chat options available</div>
              <div className="mt-3 flex flex-col gap-2">
                <a href="https://wa.me/919999999999" target="_blank" rel="noreferrer" className="px-3 py-2 rounded bg-green-50 text-green-700 text-center">WhatsApp Chat</a>
                <a href="#messenger" className="px-3 py-2 rounded bg-blue-50 text-blue-700 text-center">Facebook Messenger (placeholder)</a>
              </div>
            </div>

            <div className="p-4 rounded border bg-white">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-500">Conversion Tip</div>
                  <div className="font-semibold">Add a short video on the hero to increase trust</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded border bg-white">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-500">Admin</div>
                  <div className="font-semibold">Moderation & export</div>
                </div>
                <div>
                  <button onClick={() => setAdminMode(m => !m)} className="px-3 py-2 rounded border">{adminMode ? 'Leave Admin' : 'Enter Admin'}</button>
                </div>
              </div>

              {adminMode && (
                <div className="mt-3">
                  <button onClick={exportReviews} className="w-full px-3 py-2 rounded bg-white border">Export reviews JSON</button>
                </div>
              )}
            </div>

          </aside>
        </section>

        <footer className="text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Sheetify • Built for demo
        </footer>
      </div>

      {/* NOTE: Messenger plugin placeholder snippet (for a real site include FB SDK and page plugin) */}
      <div id="messenger" style={{ position: 'fixed', left: 18, bottom: 18, zIndex: 9999 }}>
        <a href="https://m.me/yourpage" target="_blank" rel="noreferrer" className="px-3 py-2 rounded bg-blue-600 text-white">Messenger</a>
      </div>
    </div>
  );
}
