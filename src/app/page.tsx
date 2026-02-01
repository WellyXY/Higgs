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

interface GeneratedImage {
  id: string;
  prompt: string;
  aspect_ratio: string;
  has_image: boolean;
  status: string;
  image_url: string | null;
  created_at: string;
}

interface GeneratedVideo {
  id: string;
  source_image_id: string;
  prompt: string;
  video_url: string | null;
  status: string;
  created_at: string;
}

interface PipelineStep {
  type: 'generate_image' | 'generate_video';
  prompt: string;
  aspectRatio?: string;
  inputSource?: 'user_image' | 'previous_step';
}

interface Template {
  id: string;
  title: string;
  thumbnailURL: string | null;
  creatorAvatarURL: string | null;
  useCount: number;
  category: string;
  pipeline: PipelineStep[];
  createdAt: string;
}

type TabType = 'upload' | 'generate' | 'templates';

const CATEGORIES = [
  { value: 'mustTry', label: 'Must Try Templates' },
  { value: 'newTrending', label: 'New & Trending' },
  { value: 'topOfWeek', label: 'Top of the Week' },
  { value: 'visualEffect', label: 'Visual Effect' },
];

export default function Home() {
  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>('templates');

  // Upload state
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [records, setRecords] = useState<UploadRecord[]>([]);
  const [showRecords, setShowRecords] = useState(false);

  // Generation state
  const [genPrompt, setGenPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('1:1');
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<GeneratedVideo | null>(null);

  // Template state
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateCategory, setTemplateCategory] = useState('mustTry');
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { type: 'generate_video', prompt: '', inputSource: 'user_image' }
  ]);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Upload handlers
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

  // Generation handlers
  const handleGenerateImage = async () => {
    if (!genPrompt.trim()) {
      setMessage({ type: 'error', text: '請輸入 Prompt' });
      return;
    }

    setGenerating(true);
    setMessage(null);

    try {
      const response = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: genPrompt,
          aspect_ratio: aspectRatio,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: '圖片生成成功！' });
        await fetchGeneratedImages();
        setSelectedImageId(result.id);
      } else {
        setMessage({ type: 'error', text: result.error || '圖片生成失敗' });
      }
    } catch {
      setMessage({ type: 'error', text: '網絡錯誤，請重試' });
    } finally {
      setGenerating(false);
    }
  };

  const fetchGeneratedImages = async () => {
    try {
      const response = await fetch('/api/generate/image');
      const result = await response.json();
      if (response.ok) {
        setGeneratedImages(result.data);
      }
    } catch {
      console.error('Failed to fetch generated images');
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedImageId) {
      setMessage({ type: 'error', text: '請先選擇一張圖片' });
      return;
    }
    if (!videoPrompt.trim()) {
      setMessage({ type: 'error', text: '請輸入動畫 Prompt' });
      return;
    }

    setGeneratingVideo(true);
    setMessage(null);

    try {
      const response = await fetch('/api/generate/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_id: selectedImageId,
          prompt: videoPrompt,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: '視頻生成成功！' });
        setGeneratedVideo(result);
      } else {
        setMessage({ type: 'error', text: result.error || '視頻生成失敗' });
      }
    } catch {
      setMessage({ type: 'error', text: '網絡錯誤，請重試' });
    } finally {
      setGeneratingVideo(false);
    }
  };

  // Template handlers
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setThumbnailPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Pipeline handlers
  const addPipelineStep = () => {
    setPipelineSteps([
      ...pipelineSteps,
      { type: 'generate_video', prompt: '', inputSource: 'previous_step' }
    ]);
  };

  const removePipelineStep = (index: number) => {
    if (pipelineSteps.length > 1) {
      setPipelineSteps(pipelineSteps.filter((_, i) => i !== index));
    }
  };

  const updatePipelineStep = (index: number, updates: Partial<PipelineStep>) => {
    setPipelineSteps(pipelineSteps.map((step, i) =>
      i === index ? { ...step, ...updates } : step
    ));
  };

  const handleTemplateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setMessage(null);

    // Validate pipeline
    const validPipeline = pipelineSteps.filter(step => step.prompt.trim());
    if (validPipeline.length === 0) {
      setMessage({ type: 'error', text: '請至少添加一個有效的 Pipeline 步驟' });
      setUploading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', templateTitle);
      formData.append('category', templateCategory);
      formData.append('pipeline', JSON.stringify(validPipeline));

      if (thumbnailInputRef.current?.files?.[0]) {
        formData.append('thumbnail', thumbnailInputRef.current.files[0]);
      }
      if (avatarInputRef.current?.files?.[0]) {
        formData.append('creatorAvatar', avatarInputRef.current.files[0]);
      }

      const response = await fetch('/api/templates', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Template 新增成功！' });
        setTemplateTitle('');
        setTemplateCategory('mustTry');
        setThumbnailPreview(null);
        setAvatarPreview(null);
        setPipelineSteps([{ type: 'generate_video', prompt: '', inputSource: 'user_image' }]);
        if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
        if (avatarInputRef.current) avatarInputRef.current.value = '';
        if (showTemplates) fetchTemplates();
      } else {
        setMessage({ type: 'error', text: result.error || '新增失敗' });
      }
    } catch {
      setMessage({ type: 'error', text: '網絡錯誤，請重試' });
    } finally {
      setUploading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      const result = await response.json();
      if (response.ok) {
        setTemplates(result.data);
        setShowTemplates(true);
      }
    } catch {
      setMessage({ type: 'error', text: '獲取 Templates 失敗' });
    }
  };

  const deleteTemplate = async (id: string) => {
    if (!confirm('確定要刪除這個 Template 嗎？')) return;

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTemplates(templates.filter(t => t.id !== id));
        setMessage({ type: 'success', text: '刪除成功' });
      }
    } catch {
      setMessage({ type: 'error', text: '刪除失敗' });
    }
  };

  const getCategoryLabel = (value: string) => {
    return CATEGORIES.find(c => c.value === value)?.label || value;
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setMessage(null);
    if (tab === 'generate') {
      fetchGeneratedImages();
    } else if (tab === 'templates') {
      fetchTemplates();
    }
  };

  return (
    <main className="min-h-screen bg-black p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2 font-mono tracking-tight">
          HIGGS STUDIO
        </h1>
        <p className="text-[#cbcbcb] mb-8 font-mono">
          管理 Templates、上傳素材、AI 生成
        </p>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => handleTabChange('templates')}
            className={`px-6 py-2 font-mono font-bold uppercase tracking-widest rounded-lg transition-colors ${
              activeTab === 'templates'
                ? 'bg-white text-black'
                : 'bg-[#1a1a1a] text-white border border-[#333333] hover:bg-[#252525]'
            }`}
          >
            Templates
          </button>
          <button
            onClick={() => handleTabChange('upload')}
            className={`px-6 py-2 font-mono font-bold uppercase tracking-widest rounded-lg transition-colors ${
              activeTab === 'upload'
                ? 'bg-white text-black'
                : 'bg-[#1a1a1a] text-white border border-[#333333] hover:bg-[#252525]'
            }`}
          >
            上傳
          </button>
          <button
            onClick={() => handleTabChange('generate')}
            className={`px-6 py-2 font-mono font-bold uppercase tracking-widest rounded-lg transition-colors ${
              activeTab === 'generate'
                ? 'bg-white text-black'
                : 'bg-[#1a1a1a] text-white border border-[#333333] hover:bg-[#252525]'
            }`}
          >
            AI 生成
          </button>
        </div>

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <form onSubmit={handleTemplateSubmit} className="space-y-6">
              {/* Title Input */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  標題 *
                </label>
                <input
                  type="text"
                  value={templateTitle}
                  onChange={(e) => setTemplateTitle(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#111111] border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors"
                  placeholder="例如：Mrs. Me"
                />
              </div>

              {/* Category Select */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  分類 *
                </label>
                <select
                  value={templateCategory}
                  onChange={(e) => setTemplateCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-[#111111] border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Thumbnail Upload */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  縮略圖 *
                </label>
                <div className="relative">
                  <input
                    ref={thumbnailInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                    id="thumbnail-upload"
                  />
                  <label
                    htmlFor="thumbnail-upload"
                    className="flex items-center justify-center w-full h-40 bg-[#111111] border border-dashed border-[#333333] rounded-lg cursor-pointer hover:border-white transition-colors"
                  >
                    {thumbnailPreview ? (
                      <img
                        src={thumbnailPreview}
                        alt="Thumbnail Preview"
                        className="max-h-36 max-w-full object-contain rounded"
                      />
                    ) : (
                      <div className="text-center">
                        <svg className="w-10 h-10 mx-auto text-[#414141] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-sm text-gray-400 font-mono">點擊上傳縮略圖</span>
                      </div>
                    )}
                  </label>
                  {thumbnailPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailPreview(null);
                        if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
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

              {/* Creator Avatar Upload */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  創作者頭像（選填）
                </label>
                <div className="relative">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="flex items-center justify-center w-full h-24 bg-[#111111] border border-dashed border-[#333333] rounded-lg cursor-pointer hover:border-white transition-colors"
                  >
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar Preview"
                        className="h-16 w-16 object-cover rounded-full"
                      />
                    ) : (
                      <div className="text-center">
                        <svg className="w-8 h-8 mx-auto text-[#414141] mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-xs text-gray-400 font-mono">點擊上傳頭像</span>
                      </div>
                    )}
                  </label>
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarPreview(null);
                        if (avatarInputRef.current) avatarInputRef.current.value = '';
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

              {/* Pipeline Editor */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  Pipeline 步驟 *
                </label>
                <div className="space-y-3">
                  {pipelineSteps.map((step, index) => (
                    <div
                      key={index}
                      className="p-4 bg-[#111111] border border-[#333333] rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-bold text-white font-mono">
                          Step {index + 1}
                        </span>
                        {pipelineSteps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePipelineStep(index)}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {/* Step Type */}
                      <div className="mb-3">
                        <label className="block text-xs text-gray-500 font-mono mb-1">類型</label>
                        <select
                          value={step.type}
                          onChange={(e) => updatePipelineStep(index, { type: e.target.value as 'generate_image' | 'generate_video' })}
                          className="w-full px-3 py-2 bg-black border border-[#333333] rounded text-white font-mono text-sm focus:outline-none focus:border-white transition-colors"
                        >
                          <option value="generate_image">生成圖片</option>
                          <option value="generate_video">生成視頻</option>
                        </select>
                      </div>

                      {/* Prompt */}
                      <div className="mb-3">
                        <label className="block text-xs text-gray-500 font-mono mb-1">Prompt</label>
                        <textarea
                          value={step.prompt}
                          onChange={(e) => updatePipelineStep(index, { prompt: e.target.value })}
                          rows={2}
                          className="w-full px-3 py-2 bg-black border border-[#333333] rounded text-white font-mono text-sm focus:outline-none focus:border-white transition-colors resize-none"
                          placeholder="輸入 Prompt..."
                        />
                      </div>

                      {/* Aspect Ratio (only for generate_image) */}
                      {step.type === 'generate_image' && (
                        <div className="mb-3">
                          <label className="block text-xs text-gray-500 font-mono mb-1">長寬比</label>
                          <select
                            value={step.aspectRatio || '1:1'}
                            onChange={(e) => updatePipelineStep(index, { aspectRatio: e.target.value })}
                            className="w-full px-3 py-2 bg-black border border-[#333333] rounded text-white font-mono text-sm focus:outline-none focus:border-white transition-colors"
                          >
                            <option value="1:1">1:1</option>
                            <option value="9:16">9:16</option>
                            <option value="16:9">16:9</option>
                          </select>
                        </div>
                      )}

                      {/* Input Source */}
                      <div>
                        <label className="block text-xs text-gray-500 font-mono mb-1">輸入來源</label>
                        <select
                          value={step.inputSource || 'user_image'}
                          onChange={(e) => updatePipelineStep(index, { inputSource: e.target.value as 'user_image' | 'previous_step' })}
                          className="w-full px-3 py-2 bg-black border border-[#333333] rounded text-white font-mono text-sm focus:outline-none focus:border-white transition-colors"
                        >
                          <option value="user_image">用戶原圖</option>
                          {index > 0 && <option value="previous_step">上一步輸出</option>}
                        </select>
                      </div>
                    </div>
                  ))}

                  {/* Add Step Button */}
                  <button
                    type="button"
                    onClick={addPipelineStep}
                    className="w-full py-3 px-4 bg-[#1a1a1a] border border-dashed border-[#333333] rounded-lg text-gray-400 font-mono text-sm hover:border-white hover:text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    添加步驟
                  </button>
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
                  {uploading ? '新增中...' : '新增 Template'}
                </button>
                <button
                  type="button"
                  onClick={fetchTemplates}
                  className="py-3 px-6 bg-[#1a1a1a] text-white font-bold font-mono uppercase tracking-widest rounded-lg border border-[#333333] hover:bg-[#252525] transition-colors"
                >
                  刷新列表
                </button>
              </div>
            </form>

            {/* Templates List */}
            {showTemplates && (
              <div className="mt-8">
                <h2 className="text-xl font-bold text-white font-mono mb-4">Templates ({templates.length})</h2>
                {templates.length === 0 ? (
                  <p className="text-gray-400 font-mono">暫無 Templates</p>
                ) : (
                  <div className="space-y-3">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="p-4 bg-[#111111] border border-[#333333] rounded-lg flex gap-4"
                      >
                        {/* Thumbnail */}
                        <div className="w-20 h-20 flex-shrink-0 bg-[#1a1a1a] rounded-lg overflow-hidden">
                          {template.thumbnailURL ? (
                            <img
                              src={template.thumbnailURL}
                              alt={template.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg className="w-8 h-8 text-[#414141]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-white font-mono truncate">{template.title}</span>
                            {template.creatorAvatarURL && (
                              <img
                                src={template.creatorAvatarURL}
                                alt="Creator"
                                className="w-5 h-5 rounded-full"
                              />
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2 mb-2">
                            <span className="text-xs px-2 py-1 bg-blue-900/50 text-blue-300 rounded font-mono">
                              {getCategoryLabel(template.category)}
                            </span>
                            <span className="text-xs px-2 py-1 bg-purple-900/50 text-purple-300 rounded font-mono">
                              +{template.useCount.toLocaleString()} uses
                            </span>
                            {template.pipeline && template.pipeline.length > 0 && (
                              <span className="text-xs px-2 py-1 bg-green-900/50 text-green-300 rounded font-mono">
                                {template.pipeline.length} step{template.pipeline.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500 font-mono">
                            {new Date(template.createdAt).toLocaleString('zh-TW')}
                          </span>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => deleteTemplate(template.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors self-start"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* API Info */}
            <div className="mt-8 p-4 bg-[#0a0a0a] border border-[#222222] rounded-lg">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 font-mono">
                API for iOS App
              </h3>
              <div className="space-y-2 text-sm font-mono text-gray-500">
                <p><span className="text-green-400">GET</span> /api/templates</p>
                <p><span className="text-green-400">GET</span> /api/templates?category=mustTry</p>
                <p><span className="text-yellow-400">PATCH</span> /api/templates/[id] → +1 useCount</p>
                <p><span className="text-blue-400">POST</span> /api/templates/execute</p>
                <p className="text-xs text-gray-600 ml-4">FormData: templateId, userImage</p>
              </div>
            </div>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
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
        )}

        {/* Generate Tab */}
        {activeTab === 'generate' && (
          <div className="space-y-8">
            {/* Image Generation Section */}
            <div className="p-6 bg-[#111111] border border-[#333333] rounded-lg">
              <h2 className="text-lg font-bold text-white font-mono mb-4">圖片生成</h2>

              {/* Prompt Input */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  Prompt *
                </label>
                <textarea
                  value={genPrompt}
                  onChange={(e) => setGenPrompt(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-black border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors resize-none"
                  placeholder="描述你想要生成的圖片..."
                />
              </div>

              {/* Aspect Ratio Selector */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  長寬比
                </label>
                <div className="flex gap-3">
                  {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`flex-1 py-3 px-4 rounded-lg border transition-colors ${
                        aspectRatio === ratio
                          ? 'bg-white text-black border-white'
                          : 'bg-black text-white border-[#333333] hover:border-white'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`border-2 ${
                            aspectRatio === ratio ? 'border-black' : 'border-[#666666]'
                          }`}
                          style={{
                            width: ratio === '9:16' ? '18px' : ratio === '16:9' ? '32px' : '24px',
                            height: ratio === '9:16' ? '32px' : ratio === '16:9' ? '18px' : '24px',
                          }}
                        />
                        <span className="text-xs font-mono">{ratio}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateImage}
                disabled={generating || !genPrompt.trim()}
                className="w-full py-3 px-6 bg-white text-black font-bold font-mono uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? '生成中...' : '生成圖片'}
              </button>
            </div>

            {/* Generated Images Gallery */}
            {generatedImages.length > 0 && (
              <div className="p-6 bg-[#111111] border border-[#333333] rounded-lg">
                <h2 className="text-lg font-bold text-white font-mono mb-4">已生成的圖片</h2>
                <p className="text-xs text-gray-400 font-mono mb-4">點擊選擇圖片以生成視頻</p>
                <div className="grid grid-cols-3 gap-3">
                  {generatedImages.filter(img => img.has_image).map((img) => (
                    <button
                      key={img.id}
                      onClick={() => setSelectedImageId(img.id)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImageId === img.id
                          ? 'border-white'
                          : 'border-transparent hover:border-[#666666]'
                      }`}
                    >
                      <img
                        src={`/api/generate/image/${img.id}?format=binary`}
                        alt={img.prompt}
                        className="w-full h-full object-cover"
                      />
                      {selectedImageId === img.id && (
                        <div className="absolute inset-0 bg-white/20 flex items-center justify-center">
                          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Video Generation Section */}
            <div className="p-6 bg-[#111111] border border-[#333333] rounded-lg">
              <h2 className="text-lg font-bold text-white font-mono mb-4">視頻生成</h2>

              {/* Selected Image Preview */}
              {selectedImageId && (
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                    選中的圖片
                  </label>
                  <div className="w-32 h-32 rounded-lg overflow-hidden border border-[#333333]">
                    <img
                      src={`/api/generate/image/${selectedImageId}?format=binary`}
                      alt="Selected"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Video Prompt Input */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                  動畫 Prompt *
                </label>
                <textarea
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-black border border-[#333333] rounded-lg text-white font-mono focus:outline-none focus:border-white transition-colors resize-none"
                  placeholder="描述你想要的動畫效果..."
                />
              </div>

              {/* Generate Video Button */}
              <button
                onClick={handleGenerateVideo}
                disabled={generatingVideo || !selectedImageId || !videoPrompt.trim()}
                className="w-full py-3 px-6 bg-white text-black font-bold font-mono uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generatingVideo ? '生成中...' : '生成視頻'}
              </button>

              {/* Generated Video Preview */}
              {generatedVideo?.video_url && (
                <div className="mt-4">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 font-mono">
                    生成的視頻
                  </label>
                  <video
                    src={generatedVideo.video_url}
                    controls
                    className="w-full rounded-lg"
                  />
                </div>
              )}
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
          </div>
        )}

        {/* Records List (for Upload tab) */}
        {activeTab === 'upload' && showRecords && (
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
