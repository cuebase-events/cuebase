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
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
            Organizer Library
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            Speakers Directory
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 text-sm font-semibold text-white hover:bg-[#6D28D9] hover:text-white"
        >
          <Plus className="h-4 w-4 text-white" />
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
          className="mt-6 space-y-5 border-b border-border pb-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Meera Nair"
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Role / Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Principal Engineer"
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Organization
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Cuebase Labs"
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Photo URL
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                X / Twitter URL
              </label>
              <input
                type="url"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Website URL
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Short Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#7C3AED] px-6 text-sm font-semibold text-white hover:bg-[#6D28D9] hover:text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Speaker"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-10 font-mono text-xs text-muted-foreground">
          Loading speakers...
        </div>
      ) : speakers.length === 0 ? (
        <div className="border-b border-border py-14">
          <p className="text-lg font-medium text-foreground">
            No speakers added yet.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Build your reusable speaker directory here and attach speakers to
            event sessions.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border border-b border-border">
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
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-elevated font-mono text-sm font-semibold text-[#7C3AED] dark:text-[#9878FF]">
                    {sp.name[0]?.toUpperCase()}
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    {sp.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {sp.title}
                    {sp.organization ? ` · ${sp.organization}` : ""}
                  </p>
                  {sp.bio && (
                    <p className="mt-2 max-w-2xl text-sm text-foreground/80">
                      {sp.bio}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(sp.id)}
                aria-label="Delete speaker"
                className="text-muted-foreground hover:text-red-400"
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
