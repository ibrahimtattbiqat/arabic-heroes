'use client';

import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useApp } from './AppProvider';

export function PwaInstallBanner() {
  const { lang, canInstall, isIos, isStandalone, installApp } = useApp();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || isStandalone) return null;
  if (!canInstall && !isIos) return null;

  return (
    <div className="mb-3 rounded-2xl border border-brand-200 bg-gradient-to-l from-brand-50 via-white to-skyfun-50 p-3 shadow-sm">
      <div className="flex items-start gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          {canInstall ? <Download className="h-4 w-4" /> : <Share className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-extrabold text-slate-900">
            {lang === 'ar' ? 'ثبّت التطبيق للعمل بدون إنترنت!' : 'Install Arabic Heroes for offline play!'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600">
            {canInstall
              ? lang === 'ar'
                ? 'أضفه للشاشة الرئيسية وافتحه في أي وقت.'
                : 'Add to your home screen for instant offline access.'
              : lang === 'ar'
              ? 'في Safari اضغط مشاركة (↑) ثم «إضافة إلى الشاشة الرئيسية».'
              : 'In Safari, tap Share (↑) then "Add to Home Screen".'}
          </p>
          {canInstall && (
            <button type="button" onClick={() => installApp()} className="mt-2 btn-primary px-3.5 py-1.5 text-xs">
              <Download className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'تثبيت الآن' : 'Install Now'}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
