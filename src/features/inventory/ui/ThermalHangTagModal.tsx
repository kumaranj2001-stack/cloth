import React, { useState, useRef, useEffect } from 'react';
import { X, Printer, Download, Sparkles, Layers } from 'lucide-react';
import { ApparelVariant } from '../../../entities/apparel/model/types';
import { StoreProfile } from '../../../entities/store/model/types';
import { renderCompactTagCanvas, renderExtendedTagCanvas } from '../../../shared/lib/thermalCanvas';

interface ThermalHangTagModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant: ApparelVariant;
  store: StoreProfile;
}

export const ThermalHangTagModal: React.FC<ThermalHangTagModalProps> = ({
  isOpen,
  onClose,
  variant,
  store,
}) => {
  const [tagType, setTagType] = useState<'compact' | 'extended'>('compact');
  const [printQty, setPrintQty] = useState(1);
  const [fabricComp, setFabricComp] = useState('100% Premium Cotton');
  const [batchNum, setBatchNum] = useState('B-2026-01');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    if (tagType === 'compact') {
      renderCompactTagCanvas(canvasRef.current, variant, store);
    } else {
      renderExtendedTagCanvas(canvasRef.current, variant, store, fabricComp, batchNum);
    }
  }, [isOpen, tagType, variant, store, fabricComp, batchNum]);

  if (!isOpen) return null;

  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `hangtag-${variant.sku}-${tagType}.png`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <Printer className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">In-House 203-DPI Thermal Hang-Tag Generator</h3>
              <p className="text-xs text-slate-400">Direct ESC/POS / TSC / Zebra / Citizen Barcode Batch Printing</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900">
          {/* Controls */}
          <div className="space-y-4 text-xs">
            {/* Tag Dimension Selector */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">
                Sticker Dimensions & Layout
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTagType('compact')}
                  className={`p-2.5 rounded-xl text-left border cursor-pointer transition-all ${
                    tagType === 'compact'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'
                  }`}
                >
                  <strong className="block text-slate-200">Compact 50×25mm</strong>
                  <span className="text-[10px] text-slate-400">18mm Level L QR + Store, SKU, Size, MRP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTagType('extended')}
                  className={`p-2.5 rounded-xl text-left border cursor-pointer transition-all ${
                    tagType === 'extended'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'
                  }`}
                >
                  <strong className="block text-slate-200">Extended 50×38mm</strong>
                  <span className="text-[10px] text-slate-400">22mm QR + Brand, Fabric, HSN, Batch, Dual MRP</span>
                </button>
              </div>
            </div>

            {/* Extended fields */}
            {tagType === 'extended' && (
              <div className="space-y-2 bg-slate-800/60 p-3 rounded-xl border border-slate-750">
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Fabric Composition</label>
                  <input
                    type="text"
                    value={fabricComp}
                    onChange={e => setFabricComp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-medium block mb-1">Batch / Lot No.</label>
                  <input
                    type="text"
                    value={batchNum}
                    onChange={e => setBatchNum(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-100 font-mono"
                  />
                </div>
              </div>
            )}

            {/* Print Quantity */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">
                Sticker Batch Print Quantity
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={printQty}
                  onChange={e => setPrintQty(Math.max(1, Number(e.target.value)))}
                  className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-center font-bold font-mono text-white"
                />
                <span className="text-slate-400 text-[11px]">hang-tags to spool</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleDownloadPNG}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Save PNG</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print ({printQty})</span>
              </button>
            </div>
          </div>

          {/* Canvas Live Preview */}
          <div className="flex flex-col items-center justify-center bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-mono mb-2 uppercase tracking-wider">
              203-DPI Native Raster Preview ({tagType === 'compact' ? '50×25mm' : '50×38mm'})
            </span>
            <div className="border border-slate-700 shadow-2xl bg-white p-2 rounded">
              <canvas
                ref={canvasRef}
                id="thermal-hangtag-print-area"
                className="max-w-full h-auto block"
              />
            </div>
            <span className="text-[10px] text-slate-500 mt-2 text-center">
              Level L QR Token: <strong className="text-slate-400 font-mono">{variant.qrCodeIdentifier}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
