"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Microphone, Plus, Trash } from "@phosphor-icons/react";
import { v1Fetch, type Speaker } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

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
      const data = await v1Fetch<Speaker[]>("/speakers");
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
      await v1Fetch("/speakers", {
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
      await v1Fetch(`/speakers/${id}`, { method: "DELETE" });
      await loadSpeakers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete speaker");
    }
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <StatusPill tone="lavender">Organizer Library</StatusPill>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18181B]">
            Speakers Directory
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Build reusable speaker profiles and attach them to event sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B] hover:opacity-90"
        >
          <Plus size={14} weight="bold" />
          <span>{showForm ? "Cancel" : "Add Speaker"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <BentoCard className="p-6 sm:p-7">
          <form onSubmit={handleCreate} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Meera Nair"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Principal Engineer"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Organization
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Cuebase Labs"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Photo URL
                </label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  X / Twitter URL
                </label>
                <input
                  type="url"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Website URL
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Speaker"}
            </button>
          </form>
        </BentoCard>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : speakers.length === 0 ? (
        <BentoCard className="p-12 text-center">
          <Microphone size={28} weight="duotone" className="mx-auto text-[#6B7280]" />
          <p className="mt-3 text-base font-semibold text-[#18181B]">
            No speakers added yet.
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Build your reusable speaker directory here and attach speakers to event sessions.
          </p>
        </BentoCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {speakers.map((sp) => (
            <BentoCard
              key={sp.id}
              className="flex items-start justify-between gap-4 p-6"
            >
              <div className="flex items-start gap-4">
                {sp.photo_url ? (
                  <img
                    src={sp.photo_url}
                    alt={sp.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-sm font-bold text-[#D4F65B]">
                    {sp.name[0]?.toUpperCase()}
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-bold text-[#18181B]">
                    {sp.name}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {sp.title}
                    {sp.organization ? ` · ${sp.organization}` : ""}
                  </p>
                  {sp.bio && (
                    <p className="mt-2 max-w-2xl text-sm text-[#6B7280]">
                      {sp.bio}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(sp.id)}
                aria-label="Delete speaker"
                className="rounded-full border border-[#E5E7EB] p-2 text-[#6B7280] hover:border-red-300 hover:text-red-600"
              >
                <Trash size={14} />
              </button>
            </BentoCard>
          ))}
        </div>
      )}
    </div>
  );
}
