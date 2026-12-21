import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Link2,
  Check,
  Copy,
  FileDown,
  FileUp,
} from 'lucide-react';
import {
  PlanSnapshot,
  buildShareUrl,
  exportPlanJsonFile,
  parsePlanJsonText,
} from '../utils/sharePlan';

interface ShareModalProps {
  open: boolean;
  plan: PlanSnapshot;
  onClose: () => void;
  onImportPlan: (plan: PlanSnapshot) => void;
  onNotify: (msg: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  open,
  plan,
  onClose,
  onImportPlan,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const shareUrl = useMemo(() => {
    if (!open) return '';
    return buildShareUrl(plan);
  }, [open, plan]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onNotify('คัดลอกลิงก์แก้ไขผังโต๊ะแล้ว ส่งต่อทาง LINE หรือแชทได้เลย');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.getElementById('share-plan-url-input') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        onNotify('คัดลอกลิงก์เรียบร้อยแล้ว');
        window.setTimeout(() => setCopied(false), 2200);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const loaded = parsePlanJsonText(text);
      if (!loaded) {
        setImportError('ไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์ .json ที่ส่งออกจากผังนี้');
        return;
      }
      onImportPlan(loaded);
      onNotify('นำเข้าผังโต๊ะจากไฟล์เรียบร้อยแล้ว');
      onClose();
    } catch {
      setImportError('ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] rounded-xl bg-white shadow-2xl border border-[#dbe2ec] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5ebf2]">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#0C1654]" />
            <h2
              id="share-modal-title"
              className="text-[15px] font-bold text-[#0C1654]"
            >
              แชร์ลิงก์ให้แก้ไขผังโต๊ะ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="space-y-2.5">
            <p className="text-[13px] text-slate-600 leading-relaxed">
              คัดลอกลิงก์นี้ส่งให้หัวหน้าเปิดดูและลากจัดวางโต๊ะได้ทันที
              <strong className="font-semibold text-[#141c33]"> โดยไม่ต้องล็อกอิน</strong>
              {' '}เมื่อแก้ไขเสร็จให้หัวหน้ากดปุ่มเดียวกันนี้เพื่อส่งลิงก์ฉบับอัปเดตกลับมา
            </p>

            <div className="flex items-center gap-2">
              <input
                id="share-plan-url-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 h-[38px] rounded-md border border-[#d6dee8] bg-[#f8fafc] px-3 text-xs text-slate-700 font-mono focus:outline-none focus:border-[#0C1654]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 h-[38px] inline-flex items-center gap-1.5 px-4 rounded-md bg-[#0C1654] text-white text-xs font-semibold hover:bg-[#172880] transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอกลิงก์</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              ลิงก์นี้บรรจุตำแหน่งโต๊ะ ชื่อแผนก ธีม และการตกแต่งปัจจุบันทั้งหมดไว้ครบในตัว
            </p>
          </div>

          <div className="pt-4 border-t border-[#e5ebf2] space-y-2.5">
            <p className="text-xs font-semibold text-slate-500">
              ทางเลือกสำรอง: ส่งเป็นไฟล์ (.json)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  exportPlanJsonFile(plan);
                  onNotify('ดาวน์โหลดไฟล์ผังโต๊ะ (.json) เรียบร้อยแล้ว');
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-[#cbd5e1] bg-white text-xs font-semibold text-[#141c33] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>ส่งออกไฟล์</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-[#cbd5e1] bg-white text-xs font-semibold text-[#141c33] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>นำเข้าไฟล์</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {importError && (
              <p className="text-xs text-rose-700">{importError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
