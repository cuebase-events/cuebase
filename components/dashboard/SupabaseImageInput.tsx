"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { uploadImageToSupabase } from "@/lib/api";

interface SupabaseImageInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
}

export default function SupabaseImageInput({
  label,
  value,
  onChange,
  folder,
}: SupabaseImageInputProps) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const url = await uploadImageToSupabase(file, folder);
      onChange(url);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
        {label}
      </label>
      <div className="mt-2 flex items-center gap-3">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or upload to Supabase"
          className="w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
        />
        <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] px-3.5 font-mono text-xs text-[#C4F05A] hover:border-[#C4F05A]">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
        </label>
      </div>
      {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
      {value && (
        <img
          src={value}
          alt={label}
          className="mt-2 h-14 w-24 border border-white/10 object-cover"
        />
      )}
    </div>
  );
}
