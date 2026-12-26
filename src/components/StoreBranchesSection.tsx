import React from 'react';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { toPersianDigits } from '../data/tierData';

interface StoreBranchesSectionProps {
  themeMode: 'light' | 'dark';
}

interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  area: string;
  lat: number;
  lng: number;
  mapsUrl: string;
}

const BRANCHES: Branch[] = [
  {
    id: 'jahanshar',
    name: 'شعبه جهانشهر',
    city: 'کرج',
    address: 'کرج - جهانشهر - بلوار جمهوری - قبل از زیرگذر - نبش کوچه اربابی (آناهیتا)',
    area: 'بلوار جمهوری',
    lat: 35.827335,
    lng: 50.978923,
    mapsUrl: 'https://maps.google.com/?q=35.827335,50.978923',
  },
  {
    id: 'azimieh',
    name: 'شعبه عظیمیه',
    city: 'کرج',
    address: `کرج - عظیمیه - برج ماندگار - پلاک ${toPersianDigits(97)}`,
    area: 'برج ماندگار',
    lat: 35.835838,
    lng: 51.0104471,
    mapsUrl: 'https://maps.google.com/?q=35.835838,51.0104471',
  },
  {
    id: 'vanush',
    name: 'شعبه ونوش',
    city: 'مازندران',
    address: 'مازندران - ونوش',
    area: 'شعبه شمال',
    lat: 36.5715843,
    lng: 51.8616065,
    mapsUrl: 'https://maps.google.com/?q=36.5715843,51.8616065',
  },
];

export const StoreBranchesSection: React.FC<StoreBranchesSectionProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <section
      aria-label="آدرس شعب فروشگاه پوشاک لی لی کیدز"
      className="w-full max-w-5xl mx-auto py-4 sm:py-6 px-3 sm:px-6"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-5">
        <div>
          <div
            className={`flex items-center gap-1.5 text-xs font-bold mb-1 ${
              isLight ? 'text-emerald-700' : 'text-emerald-400'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>شعب حضوری</span>
            <span className="text-zinc-500">·</span>
            <span>{toPersianDigits(3)} شعبه فعال</span>
          </div>
          <h2
            className={`text-lg sm:text-2xl font-black ${
              isLight ? 'text-zinc-900' : 'text-white'
            }`}
          >
            آدرس شعب فروشگاه پوشاک لی لی کیدز
          </h2>
        </div>

        <span className={`text-xs hidden sm:inline-block ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
          برای مسیریابی روی دکمه مسیریابی یا آیکون فلش کلیک کنید
        </span>
      </div>

      {/* 3 Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {BRANCHES.map((branch) => {
          return (
            <div
              key={branch.id}
              className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between ${
                isLight
                  ? 'bg-white border-zinc-200 shadow-sm hover:border-emerald-500'
                  : 'bg-[#121614] border-zinc-800 hover:border-emerald-500/50 shadow-md'
              }`}
            >
              <div>
                {/* Header of the Card */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer group border ${
                        isLight
                          ? 'bg-zinc-100 hover:bg-emerald-600 hover:text-white text-emerald-700 border-zinc-200'
                          : 'bg-zinc-900 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 border-zinc-800 hover:border-emerald-400'
                      }`}
                      title={`مسیریابی ${branch.name} در Google Maps`}
                      aria-label={`مسیریابی ${branch.name} در Google Maps`}
                    >
                      <Navigation className="w-4 h-4 transition-transform group-hover:scale-110 group-hover:-rotate-12" />
                    </a>

                    <div>
                      <h3
                        className={`text-sm sm:text-base font-black ${
                          isLight ? 'text-zinc-900' : 'text-white'
                        }`}
                      >
                        {branch.name}
                      </h3>
                      <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 font-medium">
                        <span>{branch.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>{branch.area}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Paragraph */}
                <p
                  className={`text-xs sm:text-[13px] leading-relaxed mb-4 ${
                    isLight ? 'text-zinc-700' : 'text-zinc-300'
                  }`}
                >
                  {branch.address}
                </p>
              </div>

              {/* Action Button: مسیریابی */}
              <div className={`pt-3 border-t ${isLight ? 'border-zinc-100' : 'border-zinc-800/90'}`}>
                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                    isLight
                      ? 'bg-zinc-100 hover:bg-emerald-600 hover:text-white text-zinc-900 border-zinc-200 hover:border-emerald-600'
                      : 'bg-emerald-500/10 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-300 border-emerald-500/30 hover:border-emerald-400'
                  }`}
                  title={`مسیریابی ${branch.name} در Google Maps`}
                  aria-label={`مسیریابی ${branch.name}`}
                >
                  <Navigation className="w-4 h-4" />
                  <span>مسیریابی</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
