"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, type Speaker } from "@/lib/api";

export default function SpeakersLibraryPage() {
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [twitter, setTwitter] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);

  const loadSpeakers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Speaker[]>("/speakers");
      setSpeakers(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load speakers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpeakers();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await apiFetch("/speakers", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          title: title.trim(),
          organization: organization.trim(),
          bio: bio.trim(),
          photo_url: photoUrl.trim() || null,
          social_links: {
            linkedin: linkedin.trim() || null,
            twitter: twitter.trim() || null,
            website: website.trim() || null,
          },
        }),
      });
      setName("");
      setTitle("");
      setOrganization("");
      setBio("");
      setPhotoUrl("");
      setLinkedin("");
      setTwitter("");
      setWebsite("");
      setShowForm(false);
      await loadSpeakers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create speaker");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/speakers/${id}`, { method: "DELETE" });
      await loadSpeakers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete speaker");
    }
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Organizer Library
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
            Speakers Directory
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-4 w-4 text-black" />
          <span>{showForm ? "Cancel" : "Add Speaker"}</span>
        </button>
      </div>

      {error && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-6 space-y-5 border-b border-white/8 pb-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Meera Nair"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Role / Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Principal Engineer"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Organization
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Cuebase Labs"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Photo URL
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                X / Twitter URL
              </label>
              <input
                type="url"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Website URL
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Short Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Speaker"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-10 font-mono text-xs text-[#92918F]">
          Loading speakers...
        </div>
      ) : speakers.length === 0 ? (
        <div className="border-b border-white/8 py-14">
          <p className="text-lg font-medium text-[#F5F5F0]">
            No speakers added yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Build your reusable speaker directory here and attach speakers to
            event sessions.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {speakers.map((sp) => (
            <div
              key={sp.id}
              className="flex items-start justify-between gap-4 py-6"
            >
              <div className="flex items-start gap-4">
                {sp.photo_url ? (
                  <img
                    src={sp.photo_url}
                    alt={sp.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#19181E] font-mono text-sm font-semibold text-[#C4F05A]">
                    {sp.name[0]?.toUpperCase()}
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-semibold text-[#F5F5F0]">
                    {sp.name}
                  </h2>
                  <p className="text-xs text-[#92918F]">
                    {sp.title}
                    {sp.organization ? ` · ${sp.organization}` : ""}
                  </p>
                  {sp.bio && (
                    <p className="mt-2 max-w-2xl text-sm text-[#F5F5F0]/80">
                      {sp.bio}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(sp.id)}
                aria-label="Delete speaker"
                className="text-[#92918F] hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
