import React, { useState, useEffect } from 'react';

interface StructuredPromptEditorProps {
  value: string;
  onChange: (value: string) => void;
}

interface PromptSection {
  id: string;
  heading: string;
  content: string;
}

export const StructuredPromptEditor: React.FC<StructuredPromptEditorProps> = ({ value, onChange }) => {
  const [sections, setSections] = useState<PromptSection[]>([]);
  const [isRawMode, setIsRawMode] = useState(false);

  useEffect(() => {
    // Only re-parse if the incoming value is significantly different from what we'd reconstruct
    // to avoid cursor jumping while typing.
    const currentReconstructed = reconstructValueWithoutCallback(sections);
    if (value !== currentReconstructed) {
      parseValue(value);
    }
  }, [value]);

  const parseValue = (val: string) => {
    const lines = val.split('\n');
    const parsedSections: PromptSection[] = [];
    
    let currentHeading = 'General';
    let currentContent: string[] = [];
    
    const finalizeSection = () => {
      if (currentContent.length > 0 || currentHeading !== 'General') {
         parsedSections.push({
           id: Math.random().toString(36).substr(2, 9),
           heading: currentHeading,
           content: currentContent.join('\n').trim()
         });
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const headerMatch = line.match(/^(#{1,6}\s+|\*\*(.+?)\*\*:\s*|^([A-Z][a-zA-Z\s]+):\s*$)/);
      
      if (headerMatch && line.trim().length < 50) {
         finalizeSection();
         currentHeading = line.replace(/#/g, '').replace(/\*/g, '').replace(/:/g, '').trim();
         currentContent = [];
      } else {
         currentContent.push(line);
      }
    }
    finalizeSection();
    
    if (parsedSections.length < 2) {
      setSections([{ id: 'raw', heading: 'Prompt Content', content: val }]);
    } else {
      setSections(parsedSections);
    }
  };

  const handleSectionChange = (id: string, newContent: string) => {
    const newSections = sections.map(s => s.id === id ? { ...s, content: newContent } : s);
    setSections(newSections);
    onChange(reconstructValueWithoutCallback(newSections));
  };

  const handleHeadingChange = (id: string, newHeading: string) => {
    const newSections = sections.map(s => s.id === id ? { ...s, heading: newHeading } : s);
    setSections(newSections);
    onChange(reconstructValueWithoutCallback(newSections));
  };

  const reconstructValueWithoutCallback = (secs: PromptSection[]) => {
    return secs.map(s => {
      if (s.heading === 'Prompt Content' || s.heading === 'General') {
        return s.content;
      }
      return `### ${s.heading}\n${s.content}`;
    }).join('\n\n');
  };

  if (isRawMode) {
    return (
      <div className="flex flex-col h-full bg-transparent p-4 relative">
        <div className="flex justify-end mb-2 shrink-0">
          <button
            onClick={() => setIsRawMode(false)}
            className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 hover:text-blue-500 transition-colors cursor-pointer z-10 relative bg-white/80 dark:bg-neutral-900/80 px-2 py-1 rounded"
          >
            Switch to Structured Mode
          </button>
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 w-full p-4 font-mono text-sm text-neutral-800 dark:text-neutral-200 bg-transparent resize-none focus:outline-none"
          spellCheck="false"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-transparent overflow-y-auto p-4 space-y-4">
      <div className="flex justify-end shrink-0">
        <button
          onClick={() => setIsRawMode(true)}
          className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 hover:text-blue-500 transition-colors cursor-pointer"
        >
          Switch to Raw Text
        </button>
      </div>
      {sections.map(section => (
        <div key={section.id} className="group relative bg-white dark:bg-neutral-800/50 rounded-xl border border-neutral-200 dark:border-neutral-700/50 focus-within:border-blue-400 dark:focus-within:border-blue-500 transition-colors overflow-hidden flex flex-col shrink-0">
          <input
            type="text"
            value={section.heading}
            onChange={(e) => handleHeadingChange(section.id, e.target.value)}
            className="px-3 py-2 text-xs font-bold bg-neutral-50 dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700 focus:outline-none text-neutral-700 dark:text-neutral-300"
          />
          <textarea
             value={section.content}
             onChange={(e) => handleSectionChange(section.id, e.target.value)}
             className="w-full p-3 text-sm font-mono text-neutral-800 dark:text-neutral-200 bg-transparent resize-y focus:outline-none min-h-[100px]"
             spellCheck="false"
          />
        </div>
      ))}
    </div>
  );
};
