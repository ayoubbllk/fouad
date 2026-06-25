"use client";

import { useState, useRef } from "react";
import { Upload, Link2, X, Image as ImageIcon, Film } from "lucide-react";
import Image from "next/image";

interface AdminMediaFieldProps {
  label: string;
  urls: string[];
  onChange: (urls: string[]) => void;
  folder: "products" | "blog" | "categories";
  acceptImages?: boolean;
  acceptVideos?: boolean;
  hint?: string;
}

export default function AdminMediaField({
  label,
  urls,
  onChange,
  folder,
  acceptImages = true,
  acceptVideos = false,
  hint,
}: AdminMediaFieldProps) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!urls.includes(trimmed)) {
      onChange([...urls, trimmed]);
    }
    setUrlInput("");
  };

  const removeUrl = (index: number) => {
    onChange(urls.filter((_, i) => i !== index));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setUploading(false);

    if (data.success && data.data?.url) {
      onChange([...urls, data.data.url]);
    } else {
      alert(data.error ?? "Erreur d'upload");
    }

    if (fileRef.current) fileRef.current.value = "";
  };

  const acceptTypes = [
    acceptImages ? "image/jpeg,image/png,image/webp,image/gif" : "",
    acceptVideos ? "video/mp4,video/webm,video/quicktime" : "",
  ]
    .filter(Boolean)
    .join(",");

  const isVideo = (url: string) =>
    /\.(mp4|webm|mov)(\?|$)/i.test(url) || url.includes("/uploads/");

  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-2">
        {label}
      </label>
      {hint && <p className="text-xs text-slate-400 mb-2">{hint}</p>}

      {urls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
          {urls.map((url, i) => (
            <div
              key={`${url}-${i}`}
              className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 aspect-video"
            >
              {isVideo(url) ? (
                <div className="w-full h-full flex items-center justify-center bg-slate-900">
                  <Film className="w-8 h-8 text-white/70" />
                  <video
                    src={url}
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                    muted
                  />
                </div>
              ) : (
                <Image
                  src={url}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized={url.startsWith("/uploads/")}
                />
              )}
              <button
                type="button"
                onClick={() => removeUrl(i)}
                className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mb-2">
        <div className="relative flex-1 flex">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="admin-input pl-9 flex-1"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Coller une URL (image ou vidéo)..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
          />
        </div>
        <button
          type="button"
          onClick={addUrl}
          className="admin-btn-secondary shrink-0"
        >
          Ajouter
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={acceptTypes}
          onChange={handleUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="admin-btn-secondary flex items-center gap-2 text-sm"
        >
          {uploading ? (
            "Upload..."
          ) : (
            <>
              <Upload className="w-4 h-4" />
              {acceptVideos ? "Uploader photo/vidéo" : "Uploader une photo"}
            </>
          )}
        </button>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <ImageIcon className="w-3 h-3" />
          JPG, PNG, WebP
          {acceptVideos && (
            <>
              {" · "}
              <Film className="w-3 h-3" /> MP4, WebM
            </>
          )}
        </span>
      </div>
    </div>
  );
}
