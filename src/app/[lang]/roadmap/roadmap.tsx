'use client';

import { useState } from 'react';
import { ChevronDownIcon } from '@/src/components/svg/navigation/chevron-down-icon';
import { ChevronUpIcon } from '@/src/components/svg/navigation/chevron-up-icon';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';

/**
 * Roadmap entries are metadata plus translation keys.
 *
 * Every word a visitor reads - the milestone title and description, and each
 * line inside the expanded panel - lives in the translation catalogue under
 * `roadmap.item.<id>.*`, so the page follows the language switcher like the
 * rest of the site. Only the things that are not language are literals here:
 * the id, the version label, the date, the status and the category.
 *
 * These dates are literal on purpose.
 *
 * The shipped entries are history: when they actually landed. Recomputing them
 * from the clock would rewrite the record every January and make the page less
 * trustworthy, not fresher. They stay exactly as released.
 *
 * Phase 2 (v5.0.0) is under way, so each of its lines says whether it is live
 * today or "coming soon" (SOON below; checked against the code and game9k.com
 * on 24/12/2026). It carries only a year, and
 * phase 3 (v6.0.0) no date, because neither end is scheduled yet. The old v3.0.0 forecast
 * was folded into phase 1, which shipped it.
 *
 * The bullet counts are literal too, and that is deliberate: they have to match
 * the keys the catalogue defines for that milestone. `tsc` catches a typo in an
 * index or a missing locale, and the render step drops a line that has no
 * translation instead of printing the raw key on screen.
 */

type RoadmapStatus = 'completed' | 'in-progress' | 'planned';
type RoadmapCategory = 'major' | 'minor' | 'patch';

interface RoadmapEntry {
  id: string;
  version: string;
  date: string;
  status: RoadmapStatus;
  category: RoadmapCategory;
  counts: { features: number; improvements: number; fixes: number };
}

type LineState = 'live' | 'soon' | 'retired';
interface Line { text: string; state?: LineState }

interface RoadmapItem extends Omit<RoadmapEntry, 'counts'> {
  title: string;
  description: string;
  features: Line[];
  improvements: Line[];
  fixes: Line[];
}

const roadmapEntries: RoadmapEntry[] = [
  // E6: the three phases agreed in the v2 design review, newest plan first.
  { id: '6.0.0', version: '6.0.0', date: '—', status: 'planned', category: 'major', counts: { features: 2, improvements: 0, fixes: 0 } },
  { id: '5.0.0', version: '5.0.0', date: '2027', status: 'in-progress', category: 'major', counts: { features: 8, improvements: 1, fixes: 0 } },
  { id: '4.0.0', version: '4.0.0', date: '2026-12-15', status: 'completed', category: 'major', counts: { features: 8, improvements: 3, fixes: 1 } },
  { id: '2.0.0', version: '2.0.0', date: '2025', status: 'completed', category: 'major', counts: { features: 12, improvements: 8, fixes: 4 } },
  { id: '1.0.0', version: '1.0.0', date: '2024-08-11', status: 'completed', category: 'major', counts: { features: 4, improvements: 3, fixes: 2 } },
  { id: 'beta-6', version: 'Beta 6.0', date: '2024-08-10', status: 'completed', category: 'minor', counts: { features: 3, improvements: 2, fixes: 0 } },
  { id: 'beta-5', version: 'Beta 5.0', date: '2024-08-09', status: 'completed', category: 'major', counts: { features: 4, improvements: 2, fixes: 2 } },
  { id: 'beta-4', version: 'Beta 4.0', date: '2024-08-08', status: 'completed', category: 'major', counts: { features: 4, improvements: 2, fixes: 2 } },
  { id: 'beta-3', version: 'Beta 3.0', date: '2024-08-07', status: 'completed', category: 'major', counts: { features: 3, improvements: 2, fixes: 2 } },
  { id: 'beta-2', version: 'Beta 2.0', date: '2024-08-06', status: 'completed', category: 'minor', counts: { features: 0, improvements: 3, fixes: 2 } },
  { id: 'beta-1', version: 'Beta 1.0', date: '2024-08-05', status: 'completed', category: 'major', counts: { features: 5, improvements: 0, fixes: 0 } },
];

/** Lines of the phase under way that players cannot use yet. Move one out when it goes live. */
const SOON = new Set(['5.0.0.features.6', '5.0.0.features.7', '5.0.0.features.8', '5.0.0.improvements.1']);
/** Shipped once and since removed: price comparison, and what came with the old PC/console game data. */
const RETIRED = new Set(['1.0.0.features.1', 'beta-6.features.3', 'beta-5.features.2', 'beta-1.features.3', 'beta-1.features.4']);

/** A finished milestone needs no label per line, except for what is gone; everything else says live or soon. */
const lineState = (id: string, status: RoadmapStatus): LineState | undefined => {
  if (RETIRED.has(id)) return 'retired';
  if (status === 'completed') return undefined;
  return status === 'planned' || SOON.has(id) ? 'soon' : 'live';
};

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/**
 * Pull the numbered bullet keys for one milestone.
 *
 * `t()` returns the key itself when a locale is missing an entry, so the filter
 * is what keeps "roadmap.item.2.0.0.features.7" from ever reaching the page: a
 * line without a translation is dropped rather than shown raw.
 */
const readKey = (t: Translate, key: string): string => {
  const text = t(key as TranslationKey);
  return text.startsWith('roadmap.item.') ? '' : text;
};

const bulletList = (
  t: Translate,
  { id, status, counts }: RoadmapEntry,
  group: 'features' | 'improvements' | 'fixes'
): Line[] =>
  Array.from({ length: counts[group] }, (_, i) => `${id}.${group}.${i + 1}`)
    .map(line => ({ text: readKey(t, `roadmap.item.${line}`), state: lineState(line, status) }))
    .filter(({ text }) => text !== '');

const resolveRoadmap = (t: Translate): RoadmapItem[] =>
  roadmapEntries.map(entry => ({
    ...entry,
    // Header strings have no numbered index to fall back on, so they are read
    // through the plain key and the entry kept as-is if a locale ever lags.
    title: readKey(t, `roadmap.item.${entry.id}.title`),
    description: readKey(t, `roadmap.item.${entry.id}.description`),
    features: bulletList(t, entry, 'features'),
    improvements: bulletList(t, entry, 'improvements'),
    fixes: bulletList(t, entry, 'fixes'),
  }));

const Roadmap = () => {
  // The phase under way starts open: its live and "coming soon" labels are the point of the page.
  const [expandedItems, setExpandedItems] = useState<string[]>(() => roadmapEntries.filter(e => e.status === 'in-progress').map(e => e.id));
  const { t } = useLanguage();
  const roadmapData = resolveRoadmap(t);

  const toggleItem = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'planned':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'major':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'minor':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'patch':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const lineBadge = (state?: LineState) => state && (
    <span
      className={`ms-2 inline-block whitespace-nowrap rounded-full border px-2 text-xs font-medium leading-5 ${getStatusColor(
        state === 'live' ? 'completed' : state === 'soon' ? 'planned' : ''
      )}`}
    >
      {state === 'live' ? t('roadmap.lineLive') : state === 'soon' ? t('roadmap.statusPlanned') : t('roadmap.lineRetired')}
    </span>
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-20 sm:pt-36 lg:pt-20">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-color_text mb-4">
              {t('roadmap.title')}
            </h1>
            <p className="text-lg text-color_text_sec max-w-2xl mx-auto">
              {t('roadmap.subtitle')}
            </p>
          </div>

          <p className="mx-auto mb-6 max-w-2xl rounded-lg border border-border_detail bg-color_sec px-4 py-3 text-center font-medium text-color_text">
            {t('roadmap.datesNote')}
          </p>

          {/* Roadmap Timeline */}
          <div className="space-y-6">
            {roadmapData.map((item, index) => (
              <div
                key={item.id}
                className={`bg-color_sec rounded-lg border border-border_detail overflow-hidden transition duration-300 ${
                  expandedItems.includes(item.id) ? 'shadow-lg' : 'shadow-md hover:shadow-lg'
                }`}
              >
                {/* Header */}
                <div 
                  className="p-6 cursor-pointer hover:bg-color_hover transition-colors duration-200"
                  onClick={() => toggleItem(item.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <h3 className="text-xl font-bold text-color_text">
                            {item.title}
                          </h3>
                          <span className={`whitespace-nowrap px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(item.status)}`}>
                            {item.status === 'completed' ? t('roadmap.statusCompleted') :
                             item.status === 'in-progress' ? t('roadmap.statusInProgress') : t('roadmap.statusPlanned')}
                          </span>
                          <span className={`whitespace-nowrap px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(item.category)}`}>
                            {item.category === 'major' ? t('roadmap.categoryMajor') :
                             item.category === 'minor' ? t('roadmap.categoryMinor') : t('roadmap.categoryPatch')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-color_text_sec">
                          <span className="font-medium">v{item.version}</span>
                          <span>{item.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {expandedItems.includes(item.id) ? (
                        <ChevronUpIcon className="w-5 h-5 text-color_icons" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-color_icons" />
                      )}
                    </div>
                  </div>
                  {item.description && (
                    <p className="text-color_text_sec mt-3">{item.description}</p>
                  )}
                </div>

                {/* Expanded Content */}
                {expandedItems.includes(item.id) && (
                  <div className="px-6 pb-6 border-t border-border_detail">
                    <div className="pt-4 space-y-4">
                      {item.features.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-color_text mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {t('roadmap.newFeatures')}
                          </h4>
                          <ul className="space-y-1">
                            {item.features.map((feature, idx) => (
                              <li key={idx} className="text-color_text_sec flex items-start gap-2">
                                <span className="text-green-600 mt-1">•</span>
                                <span>{feature.text}{lineBadge(feature.state)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.improvements.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-color_text mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            {t('roadmap.improvements')}
                          </h4>
                          <ul className="space-y-1">
                            {item.improvements.map((improvement, idx) => (
                              <li key={idx} className="text-color_text_sec flex items-start gap-2">
                                <span className="text-blue-500 mt-1">•</span>
                                <span>{improvement.text}{lineBadge(improvement.state)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.fixes.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-color_text mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                            {t('roadmap.fixes')}
                          </h4>
                          <ul className="space-y-1">
                            {item.fixes.map((fix, idx) => (
                              <li key={idx} className="text-color_text_sec flex items-start gap-2">
                                <span className="text-red-500 mt-1">•</span>
                                <span>{fix.text}{lineBadge(fix.state)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer. No repository link here: the site is the product, and the
              code is not something a visitor is being sent off to browse. */}
          <div className="mt-12 text-center">
            <p className="text-color_text_sec">{t('roadmap.contribute')}</p>
            <a
              href="mailto:admin@game9k.com"
              className="mt-2 inline-block text-color_text underline underline-offset-4 hover:text-color_hover"
            >
              admin@game9k.com
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Roadmap; 