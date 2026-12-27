"use client";

import { useState } from "react";
import { Trash, UploadSimple } from "@phosphor-icons/react";
import { uploadImageToSupabase, v1Fetch } from "@/lib/api";

interface SupabaseImageInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  entityType?: "USER" | "GROUP" | "NETWORK" | "EVENT";
  assetKind?: "avatar" | "banner" | "logo" | "cover" | "gallery" | "speaker" | "sponsor";
  entityId?: string;
}

export default function SupabaseImageInput({
  label,
  value,
  onChange,
  entityType = "USER",
  assetKind = "avatar",
  entityId,
}: SupabaseImageInputProps) {
  const [uploading, setUploading] = useState(false);
  const [objectPath, setObjectPath] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const res = await uploadImageToSupabase(file, entityType, assetKind, entityId);
      setObjectPath(res.object_path);
      onChange(res.url);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (objectPath) {
      await v1Fetch("/storage/object", {
        method: "DELETE",
        body: JSON.stringify({ object_path: objectPath }),
      }).catch(() => {});
      setObjectPath(null);
    }
    onChange("");
  };

  return (
    <div>
      <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`mt-2 flex flex-col gap-3 rounded-xl border-2 border-dashed p-3 transition-colors sm:flex-row sm:items-center ${
          dragging ? "border-[#7C3AED] bg-[#EDE9FE]/30" : "border-border bg-background"
        }`}
      >
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or drop file here..."
          className="w-full bg-transparent text-sm text-foreground focus:outline-none"
        />

        <div className="flex shrink-0 items-center gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#18181B] hover:border-[#18181B]">
            <UploadSimple size={14} weight="bold" />
            <span>{uploading ? "Uploading..." : "Upload"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />
          </label>

          {value && (
            <button
              type="button"
              onClick={handleRemove}
              title="Remove image"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-[#FF6B6B] hover:text-[#FF6B6B]"
            >
              <Trash size={14} />
            </button>
          )}
        </div>
      </div>

      {err && <p className="mt-1.5 text-xs font-medium text-[#FF6B6B]">{err}</p>}
      {value && (
        <img
          src={value}
          alt={label}
          className="crayon-box-sm mt-3 h-20 w-36 rounded-lg object-cover"
        />
      )}
    </div>
  );
}
