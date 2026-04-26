import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, Save, Upload, Trash2, Image as ImageIcon, Sparkles, Layers, Palette,
  Flame, MessageSquare, Eye, EyeOff, ToggleLeft, ToggleRight,
} from 'lucide-react';
import { getAdminToken, clearAdminToken } from '../../utils/adminAuth';

const API = process.env.REACT_APP_BACKEND_URL;

const NICHES = [
  { key: 'anti-aging', label: 'Anti-Aging', emoji: '✨', color: '#0f766e' },
  { key: 'skincare', label: 'Skincare', emoji: '💧', color: '#0e7490' },
  { key: 'cosmetics', label: 'Cosmetics', emoji: '💄', color: '#be185d' },
];

const SORT_OPTIONS = [
  { value: 'reviews_count', label: 'Most reviewed' },
  { value: 'rating', label: 'Highest rating' },
  { value: 'sort_order', label: 'Manual sort order' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
];

function deepClone(o) { return JSON.parse(JSON.stringify(o || {})); }

function ImageInput({ value, onChange, headers, label = 'Image', testId }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await axios.post(`${API}/api/admin/upload-image`, fd, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' },
      });
      onChange(r.data.url);
    } catch (e) {
      alert(e.response?.data?.detail || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="text-[11px] font-bold tracking-wider uppercase text-gray-500 mb-1.5 block">{label}</label>
      <div className="flex items-center gap-3">
        <div className="w-24 h-16 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={18} className="text-gray-400" />}
        </div>
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <input
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            placeholder="https://… or click upload"
            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
            data-testid={testId ? `${testId}-url` : undefined}
          />
          <div className="flex gap-1.5">
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => upload(e.target.files?.[0])} data-testid={testId ? `${testId}-file` : undefined} />
            <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="flex items-center gap-1 px-2.5 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold">
              <Upload size={11} /> {busy ? 'Uploading…' : 'Upload'}
            </button>
            {value && <button type="button" onClick={() => onChange('')} className="px-2.5 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold">Clear</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="text-[11px] font-bold tracking-wider uppercase text-gray-500 mb-1.5 block">{label}</label>
      {children}
      {hint && <p className="text-[10px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

function Toggle({ value, onChange, label, testId }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${value ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}
      data-testid={testId}
    >
      {value ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
      {label}
    </button>
  );
}

export default function AdminNiches() {
  const navigate = useNavigate();
  const [activeNiche, setActiveNiche] = useState('anti-aging');
  const [activeTab, setActiveTab] = useState('hero');
  const [settings, setSettings] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const token = getAdminToken();
  const headers = { 'X-Admin-Token': token };

  const load = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/site-settings`);
      setSettings(r.data || {});
      setDraft(deepClone(r.data?.niche_settings || {}));
    } catch (e) {
      if (e?.response?.status === 401) { clearAdminToken(); navigate('/admin'); }
    }
  }, [navigate]);

  useEffect(() => {
    if (!token) { navigate('/admin'); return; }
    load();
  }, [load, navigate, token]);

  if (!draft || !settings) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" /></div>;
  }

  // Make sure all 3 niches exist in draft
  NICHES.forEach(n => { if (!draft[n.key]) draft[n.key] = {}; });
  const cur = draft[activeNiche] || {};
  const setCur = (next) => setDraft({ ...draft, [activeNiche]: next });
  const patchHero = (k, v) => setCur({ ...cur, hero: { ...(cur.hero || {}), [k]: v } });
  const patchBs = (k, v) => setCur({ ...cur, bestsellers: { ...(cur.bestsellers || {}), [k]: v } });
  const patchCta = (k, v) => setCur({ ...cur, cta_section: { ...(cur.cta_section || {}), [k]: v } });

  const save = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/api/admin/site-settings`, { niche_settings: draft }, { headers });
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
      await load();
    } catch (e) {
      alert(e.response?.data?.detail || 'Save failed');
    }
    setSaving(false);
  };

  const tabs = [
    { id: 'hero', label: 'Hero Banner', icon: ImageIcon },
    { id: 'bestsellers', label: 'Bestsellers Grid', icon: Flame },
    { id: 'cta', label: 'CTA Section', icon: MessageSquare },
    { id: 'sections', label: 'Sections / Visibility', icon: Layers },
    { id: 'strip', label: 'Circular Strip', icon: Sparkles },
  ];

  const niche = NICHES.find(n => n.key === activeNiche);

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-white" data-testid="admin-niches">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 text-gray-700 hover:text-green-700 text-sm font-semibold" data-testid="back-to-dashboard">
            <ArrowLeft size={18} /> Dashboard
          </button>
          <h1 className="font-heading text-base sm:text-lg font-black text-gray-900 flex items-center gap-2">
            <Palette size={18} className="text-green-600" /> Niche Customization
          </h1>
          <div className="flex items-center gap-2">
            {savedFlash && <span className="text-xs text-green-700 font-bold">✓ Saved</span>}
            <button onClick={save} disabled={saving} className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5" data-testid="save-niches">
              <Save size={14} /> {saving ? 'Saving…' : 'Save All Changes'}
            </button>
          </div>
        </div>

        {/* Niche tabs */}
        <div className="max-w-7xl mx-auto px-5 flex gap-1 overflow-x-auto">
          {NICHES.map(n => (
            <button
              key={n.key}
              onClick={() => setActiveNiche(n.key)}
              className={`px-5 py-3 text-xs sm:text-sm font-black flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeNiche === n.key ? 'border-green-600 text-green-700 bg-green-50/40' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              data-testid={`niche-tab-${n.key}`}
              style={activeNiche === n.key ? { borderColor: n.color, color: n.color } : undefined}
            >
              <span className="text-lg">{n.emoji}</span> {n.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 py-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Section tabs */}
          <div className="border-b border-gray-200 bg-gray-50/50 px-2 flex gap-1 overflow-x-auto">
            {tabs.map(t => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === t.id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                  data-testid={`section-tab-${t.id}`}
                >
                  <Icon size={13} /> {t.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <p className="text-xs text-gray-500 -mt-1 mb-1">
              Editing <span className="font-bold" style={{ color: niche.color }}>{niche.emoji} {niche.label}</span> — changes apply to <span className="font-mono">{activeNiche === 'anti-aging' ? '/' : `/${activeNiche}`}</span>
            </p>

            {activeTab === 'hero' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <ImageInput
                    value={cur.hero?.image_desktop}
                    onChange={v => patchHero('image_desktop', v)}
                    headers={headers}
                    label="Hero Image (Desktop)"
                    testId={`hero-img-desktop-${activeNiche}`}
                  />
                  <ImageInput
                    value={cur.hero?.image_mobile}
                    onChange={v => patchHero('image_mobile', v)}
                    headers={headers}
                    label="Hero Image (Mobile, optional)"
                    testId={`hero-img-mobile-${activeNiche}`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Eyebrow (uppercase tag)">
                    <input value={cur.hero?.eyebrow || ''} onChange={e => patchHero('eyebrow', e.target.value)} placeholder="Anti-Aging Niche" className="w-full px-3 py-2 border rounded-lg text-sm" data-testid={`hero-eyebrow-${activeNiche}`} />
                  </Field>
                  <Field label="Subtitle paragraph">
                    <input value={cur.hero?.subtitle || ''} onChange={e => patchHero('subtitle', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Title — Line 1">
                    <input value={cur.hero?.title_line1 || ''} onChange={e => patchHero('title_line1', e.target.value)} placeholder="Visible firming" className="w-full px-3 py-2 border rounded-lg text-sm" data-testid={`hero-title1-${activeNiche}`} />
                  </Field>
                  <Field label="Title — Line 2 (italic)">
                    <input value={cur.hero?.title_line2 || ''} onChange={e => patchHero('title_line2', e.target.value)} placeholder="& youthful glow." className="w-full px-3 py-2 border rounded-lg text-sm" data-testid={`hero-title2-${activeNiche}`} />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <Field label="CTA 1 Label">
                    <input value={cur.hero?.cta1_label || ''} onChange={e => patchHero('cta1_label', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="CTA 1 Link">
                    <input value={cur.hero?.cta1_link || ''} onChange={e => patchHero('cta1_link', e.target.value)} placeholder="/categories" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="CTA 2 Label">
                    <input value={cur.hero?.cta2_label || ''} onChange={e => patchHero('cta2_label', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="CTA 2 Link">
                    <input value={cur.hero?.cta2_link || ''} onChange={e => patchHero('cta2_link', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Accent (primary)">
                    <input type="color" value={cur.hero?.accent || '#0f766e'} onChange={e => patchHero('accent', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                  <Field label="Accent dark (hover)">
                    <input type="color" value={cur.hero?.accent_dark || '#115e59'} onChange={e => patchHero('accent_dark', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                  <Field label="Accent BG (light pill)">
                    <input type="color" value={cur.hero?.accent_bg || '#d1fae5'} onChange={e => patchHero('accent_bg', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                </div>
              </div>
            )}

            {activeTab === 'bestsellers' && (
              <div className="space-y-4">
                <Toggle value={cur.bestsellers?.enabled !== false} onChange={v => patchBs('enabled', v)} label={cur.bestsellers?.enabled !== false ? 'Section ENABLED' : 'Section HIDDEN'} testId={`bs-toggle-${activeNiche}`} />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="Eyebrow">
                    <input value={cur.bestsellers?.eyebrow || ''} onChange={e => patchBs('eyebrow', e.target.value)} placeholder="Trending now" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="Title — prefix word(s)">
                    <input value={cur.bestsellers?.title_prefix || ''} onChange={e => patchBs('title_prefix', e.target.value)} placeholder="Anti-Aging" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="Title — italic highlight">
                    <input value={cur.bestsellers?.title_highlight || ''} onChange={e => patchBs('title_highlight', e.target.value)} placeholder="Bestsellers" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Number of products to show" hint="Max 20">
                    <input type="number" min="1" max="20" value={cur.bestsellers?.limit || 10} onChange={e => patchBs('limit', Math.max(1, Math.min(20, Number(e.target.value))))} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="Sort order">
                    <select value={cur.bestsellers?.sort_by || 'reviews_count'} onChange={e => patchBs('sort_by', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                      {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {activeTab === 'cta' && (
              <div className="space-y-4">
                <Toggle value={cur.cta_section?.enabled !== false} onChange={v => patchCta('enabled', v)} label={cur.cta_section?.enabled !== false ? 'Section ENABLED' : 'Section HIDDEN'} testId={`cta-toggle-${activeNiche}`} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Eyebrow">
                    <input value={cur.cta_section?.eyebrow || ''} onChange={e => patchCta('eyebrow', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="Headline">
                    <input value={cur.cta_section?.title || ''} onChange={e => patchCta('title', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                </div>
                <Field label="Subtitle">
                  <textarea rows={2} value={cur.cta_section?.subtitle || ''} onChange={e => patchCta('subtitle', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Button label">
                    <input value={cur.cta_section?.button_label || ''} onChange={e => patchCta('button_label', e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                  <Field label="Button link">
                    <input value={cur.cta_section?.button_link || ''} onChange={e => patchCta('button_link', e.target.value)} placeholder="/routine" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </Field>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="BG gradient — From">
                    <input type="color" value={cur.cta_section?.bg_from || '#047857'} onChange={e => patchCta('bg_from', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                  <Field label="BG gradient — Via">
                    <input type="color" value={cur.cta_section?.bg_via || '#065f46'} onChange={e => patchCta('bg_via', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                  <Field label="BG gradient — To">
                    <input type="color" value={cur.cta_section?.bg_to || '#115e59'} onChange={e => patchCta('bg_to', e.target.value)} className="w-full h-10 border rounded-lg" />
                  </Field>
                </div>
                <div
                  className="rounded-xl px-5 py-6 text-white text-center"
                  style={{ background: `linear-gradient(to right, ${cur.cta_section?.bg_from || '#047857'}, ${cur.cta_section?.bg_via || '#065f46'}, ${cur.cta_section?.bg_to || '#115e59'})` }}
                >
                  <p className="text-[10px] font-black tracking-[0.4em] text-white/70 uppercase mb-1">{cur.cta_section?.eyebrow || 'Eyebrow'}</p>
                  <h3 className="font-heading text-xl font-black mb-1">{cur.cta_section?.title || 'Headline'}</h3>
                  <p className="text-xs text-white/80">{cur.cta_section?.subtitle || 'Subtitle…'}</p>
                </div>
              </div>
            )}

            {activeTab === 'sections' && (
              <div className="space-y-3">
                <p className="text-xs text-gray-500">Toggle which page sections render on this niche home.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Toggle value={cur.show_complete_kit !== false} onChange={v => setCur({ ...cur, show_complete_kit: v })} label={`Complete Kit card (${cur.show_complete_kit !== false ? 'shown' : 'hidden'})`} testId={`vis-kit-${activeNiche}`} />
                  <Toggle value={cur.show_reviews !== false} onChange={v => setCur({ ...cur, show_reviews: v })} label={`Reviews section (${cur.show_reviews !== false ? 'shown' : 'hidden'})`} testId={`vis-reviews-${activeNiche}`} />
                  <Toggle value={cur.show_dermatologist !== false} onChange={v => setCur({ ...cur, show_dermatologist: v })} label={`Dermatologist section (${cur.show_dermatologist !== false ? 'shown' : 'hidden'})`} testId={`vis-derm-${activeNiche}`} />
                  <Toggle value={cur.show_faq !== false} onChange={v => setCur({ ...cur, show_faq: v })} label={`FAQ section (${cur.show_faq !== false ? 'shown' : 'hidden'})`} testId={`vis-faq-${activeNiche}`} />
                </div>
                <div className="bg-amber-50 ring-1 ring-amber-200 rounded-xl p-3 text-xs text-amber-900">
                  <strong>Note:</strong> Reviews / Dermatologist / FAQ sections currently only render on the Anti-Aging home. Toggling them on Skincare or Cosmetics will be applied once those modules are wired in (planned).
                </div>
              </div>
            )}

            {activeTab === 'strip' && (
              <div className="space-y-4">
                {activeNiche === 'skincare' && (
                  <>
                    <Toggle value={cur.show_concern_strip !== false} onChange={v => setCur({ ...cur, show_concern_strip: v })} label={`Circular Concern Strip (${cur.show_concern_strip !== false ? 'shown' : 'hidden'})`} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Strip title (last word becomes italic accent)">
                        <input value={cur.concern_strip_title || 'Shop by Concern'} onChange={e => setCur({ ...cur, concern_strip_title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                      </Field>
                      <Field label="Strip subtitle">
                        <input value={cur.concern_strip_subtitle || 'Pick your skin problem'} onChange={e => setCur({ ...cur, concern_strip_subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                      </Field>
                    </div>
                    <p className="text-xs text-gray-500">Concerns are managed in <button className="text-green-700 underline font-semibold" onClick={() => navigate('/admin/concerns')}>Concerns &amp; Categories</button>.</p>
                  </>
                )}
                {activeNiche === 'cosmetics' && (
                  <>
                    <Toggle value={cur.show_category_strip !== false} onChange={v => setCur({ ...cur, show_category_strip: v })} label={`Circular Category Strip (${cur.show_category_strip !== false ? 'shown' : 'hidden'})`} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Strip title">
                        <input value={cur.category_strip_title || 'Shop by Category'} onChange={e => setCur({ ...cur, category_strip_title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                      </Field>
                      <Field label="Strip subtitle">
                        <input value={cur.category_strip_subtitle || 'Lip · Eye · Brow · Face'} onChange={e => setCur({ ...cur, category_strip_subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                      </Field>
                    </div>
                    <p className="text-xs text-gray-500">Categories are managed in <button className="text-green-700 underline font-semibold" onClick={() => navigate('/admin/concerns')}>Concerns &amp; Categories</button>.</p>
                  </>
                )}
                {activeNiche === 'anti-aging' && (
                  <div className="bg-stone-50 rounded-xl p-4 text-xs text-stone-700">
                    The Anti-Aging home doesn't use a circular strip by default — it features the Complete Kit + Bestsellers grid. Use the <strong>Sections / Visibility</strong> tab to toggle the Complete Kit card.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sticky save bar (mobile-friendly) */}
        <div className="sticky bottom-3 mt-4 bg-white/95 backdrop-blur ring-1 ring-gray-200 rounded-xl px-4 py-3 flex items-center justify-between shadow-lg">
          <p className="text-xs text-gray-500">Editing <span className="font-bold text-gray-900">{niche.label}</span> — unsaved changes won't appear on the site.</p>
          <button onClick={save} disabled={saving} className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5">
            <Save size={14} /> {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
