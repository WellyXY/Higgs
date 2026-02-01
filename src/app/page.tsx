'use client';

import { useState, useRef } from 'react';

interface UploadRecord {
  id: number;
  name: string;
  prompt: string;
  has_image: boolean;
  has_video: boolean;
  created_at: string;
}

export default function Home() {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [records, setRecords] = useState<UploadRecord[]>([]);
  const [showRecords, setShowRecords] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setVideoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('prompt', prompt);

      if (imageInputRef.current?.files?.[0]) {
        formData.append('image', imageInputRef.current.files[0]);
      }
      if (videoInputRef.current?.files?.[0]) {
        formData.append('video', videoInputRef.current.files[0]);
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: '上傳成功！' });
        setName('');
        setPrompt('');
        setImagePreview(null);
        setVideoPreview(null);
        if (imageInputRef.current) imageInputRef.current.value = '';
        if (videoInputRef.current) videoInputRef.current.value = '';
      } else {
        setMessage({ type: 'error', text: result.error || '上傳失敗' });
      }
    } catch {
      setMessage({ type: 'error', text: '網絡錯誤，請重試' });
    } finally {
      setUploading(false);
    }
  };

  const fetchRecords = async () => {
    try {
      const response = await fetch('/api/upload');
      const result = await response.json();
      if (response.ok) {
        setRecords(result.data);
        setShowRecords(true);
      }
    } catch {
      setMessage({ type: 'error', text: '獲取記錄失敗' });
    }
  };

  return (
    <main className="min-h-screen bg-black p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2 font-mono tracking-tight">
          FILE UPLOAD
        </h1>
        <p className="text-[#cbcbcb] mb-8 font-mono">
          上傳圖片、視頻與相關資訊到數據庫
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Input */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
              名稱 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#111111] border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors"
              placeholder="輸入名稱"
            />
          </div>

          {/* Prompt Input */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-[#111111] border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors resize-none"
              placeholder="輸入 Prompt 內容"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
              圖片
            </label>
            <div className="relative">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="flex items-center justify-center w-full h-40 bg-[#111111] border border-dashed border-[#333333] rounded-lg cursor-pointer hover:border-white transition-colors"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-36 max-w-full object-contain rounded"
                  />
                ) : (
                  <div className="text-center">
                    <svg className="w-10 h-10 mx-auto text-[#414141] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-400 font-mono">點擊選擇圖片</span>
                  </div>
                )}
              </label>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    if (imageInputRef.current) imageInputRef.current.value = '';
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/80 rounded-full text-white hover:bg-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Video Upload */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
              視頻
            </label>
            <div className="relative">
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
                id="video-upload"
              />
              <label
                htmlFor="video-upload"
                className="flex items-center justify-center w-full h-40 bg-[#111111] border border-dashed border-[#333333] rounded-lg cursor-pointer hover:border-white transition-colors"
              >
                {videoPreview ? (
                  <video
                    src={videoPreview}
                    className="max-h-36 max-w-full object-contain rounded"
                    controls
                  />
                ) : (
                  <div className="text-center">
                    <svg className="w-10 h-10 mx-auto text-[#414141] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-400 font-mono">點擊選擇視頻</span>
                  </div>
                )}
              </label>
              {videoPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setVideoPreview(null);
                    if (videoInputRef.current) videoInputRef.current.value = '';
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/80 rounded-full text-white hover:bg-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`p-4 rounded-lg font-mono text-sm ${
                message.type === 'success'
                  ? 'bg-green-900/50 border border-green-500 text-green-300'
                  : 'bg-red-900/50 border border-red-500 text-red-300'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 py-3 px-6 bg-white text-black font-bold font-mono uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? '上傳中...' : '上傳'}
            </button>
            <button
              type="button"
              onClick={fetchRecords}
              className="py-3 px-6 bg-[#1a1a1a] text-white font-bold font-mono uppercase tracking-widest rounded-lg border border-[#333333] hover:bg-[#252525] transition-colors"
            >
              查看記錄
            </button>
          </div>
        </form>

        {/* Records List */}
        {showRecords && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white font-mono">上傳記錄</h2>
              <button
                onClick={() => setShowRecords(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {records.length === 0 ? (
              <p className="text-gray-400 font-mono">暫無記錄</p>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="p-4 bg-[#111111] border border-[#333333] rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-white font-mono">{record.name}</span>
                      <span className="text-xs text-gray-500 font-mono">
                        {new Date(record.created_at).toLocaleString('zh-TW')}
                      </span>
                    </div>
                    {record.prompt && (
                      <p className="text-sm text-gray-400 font-mono mb-2 line-clamp-2">
                        {record.prompt}
                      </p>
                    )}
                    <div className="flex gap-2">
                      {record.has_image && (
                        <span className="text-xs px-2 py-1 bg-blue-900/50 text-blue-300 rounded font-mono">
                          圖片
                        </span>
                      )}
                      {record.has_video && (
                        <span className="text-xs px-2 py-1 bg-purple-900/50 text-purple-300 rounded font-mono">
                          視頻
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
