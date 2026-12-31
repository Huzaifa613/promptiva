import React from 'react';
import { Sparkles, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { AdsterraSmartlink } from '../ads/AdsterraSmartlink';

interface FooterProps {
  onNavigate?: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-neutral-900 text-neutral-300 border-t border-neutral-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white font-display">
                Promptiva
              </span>
            </div>
            <p className="text-sm text-neutral-400 max-w-sm leading-relaxed">
              One Idea. Every AI. Perfect Prompt.
              <br />
              The universal prompt-generation platform empowering creators, developers, and business leaders with precision AI engineering.
              <br /><br />
              <strong>Free to use. No account required.</strong>
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('dashboard')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Create Prompt
                </button>
              </li>
              <li>
                <a href="#categories" className="hover:text-white transition-colors">
                  Categories
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('dashboard')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Templates
                </button>
              </li>
              <li>
                <a href="#supported-ai" className="hover:text-white transition-colors">
                  Supported AI
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Prompting FAQ
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <AdsterraSmartlink variant="link" />
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <span className="text-neutral-400">About Promptiva</span>
              </li>
              <li>
                <span className="text-neutral-400">Contact Team</span>
              </li>
              <li className="pt-2">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider block mb-1">
                  Legal
                </span>
                <span className="text-neutral-400 block text-xs hover:text-white cursor-pointer">
                  Privacy Policy
                </span>
                <span className="text-neutral-400 block text-xs hover:text-white cursor-pointer mt-1">
                  Terms of Service
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Promptiva SaaS Platform. All rights reserved.</p>
          <div className="flex items-center gap-1.5">
            <span>Built with precision for every AI</span>
            <span>•</span>
            <span>Phase 1 Architecture Foundation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
