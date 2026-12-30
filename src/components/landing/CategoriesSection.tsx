import React, { useState } from 'react';
import { CATEGORIES } from '../../services/CategoryService';
import { Layout, Image, Video, Briefcase, FileText, Code, GraduationCap, Sparkles, ArrowRight } from 'lucide-react';
import { CategoryInfo } from '../../types';

interface CategoriesSectionProps {
  onSelectCategory: (categoryName: string) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({ onSelectCategory }) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(CATEGORIES[0].id);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Layout':
        return <Layout className="w-5 h-5" />;
      case 'Image':
        return <Image className="w-5 h-5" />;
      case 'Video':
        return <Video className="w-5 h-5" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5" />;
      case 'FileText':
        return <FileText className="w-5 h-5" />;
      case 'Code':
        return <Code className="w-5 h-5" />;
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <section id="categories" className="py-20 bg-neutral-50/60 dark:bg-neutral-900/30 border-y border-neutral-200/80 dark:border-neutral-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            Universal Domain Coverage
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display">
            Explore Supported Categories
          </p>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            From technical software architecture to creative cinematic videos, Promptiva covers every discipline with precision.
          </p>
        </div>

        {/* Category Tabs / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            return (
              <div
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white dark:bg-neutral-900 border-blue-500/80 shadow-md ring-1 ring-blue-500/30'
                    : 'bg-white/80 dark:bg-neutral-900/60 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {getCategoryIcon(cat.iconName)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCategory(cat.name);
                      }}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Use</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 tracking-tight mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-3">
                    {cat.description}
                  </p>
                </div>

                {/* Subcategories tags */}
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                  {cat.subcategories.slice(0, 5).map((sub) => (
                    <span
                      key={sub}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCategory(cat.name);
                      }}
                      className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-neutral-100 hover:bg-blue-50 hover:text-blue-600 dark:bg-neutral-800 dark:hover:bg-blue-950/60 dark:hover:text-blue-300 text-neutral-600 dark:text-neutral-400 transition-colors"
                    >
                      {sub}
                    </span>
                  ))}
                  {cat.subcategories.length > 5 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-medium text-neutral-400">
                      +{cat.subcategories.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
