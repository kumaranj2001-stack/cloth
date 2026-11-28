import React, { useState } from 'react';
import { Grid, Plus, Save, Tag, RefreshCw } from 'lucide-react';
import { ApparelVariant, ParentStyle } from '../../../entities/apparel/model/types';
import { INITIAL_PARENT_STYLES, INITIAL_VARIANTS } from '../../../shared/api/adapters/mock/seedData';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { UserProfile, StoreProfile } from '../../../entities/store/model/types';
import { ThermalHangTagModal } from './ThermalHangTagModal';

interface Matrix2DGridProps {
  currentUser: UserProfile;
  store: StoreProfile;
}

export const Matrix2DGrid: React.FC<Matrix2DGridProps> = ({ currentUser, store }) => {
  const { variantRepo, inventoryRepo } = useRepositories();
  const [styles] = useState<ParentStyle[]>(INITIAL_PARENT_STYLES);
  const [selectedStyleId, setSelectedStyleId] = useState<string>(styles[0].id);
  const [variants, setVariants] = useState<ApparelVariant[]>(INITIAL_VARIANTS);

  // Inward deltas: key = variantId, value = delta
  const [inwardDeltas, setInwardDeltas] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [tagModalVariant, setTagModalVariant] = useState<ApparelVariant | null>(null);

  const activeStyle = styles.find(s => s.id === selectedStyleId) || styles[0];
  const styleVariants = variants.filter(v => v.parentStyleId === activeStyle.id);

  // Extract unique colors and sizes for the 2D matrix
  const distinctColors = Array.from(new Set(styleVariants.map(v => v.color)));
  const distinctSizes = Array.from(new Set(styleVariants.map(v => v.size)));

  const handleDeltaChange = (variantId: string, val: number) => {
    setInwardDeltas(prev => ({
      ...prev,
      [variantId]: val,
    }));
  };

  const handleSaveInwardBatch = async () => {
    const entries = Object.entries(inwardDeltas).filter(([_, qty]) => qty > 0);
    if (entries.length === 0) {
      alert('No inward stock quantities entered.');
      return;
    }

    setIsSaving(true);
    try {
      for (const [vId, qty] of entries) {
        await variantRepo.updateStockOnHand(vId, qty);
        await inventoryRepo.recordStockMovement({
          variantId: vId,
          movementType: 'inward',
          quantityDelta: qty,
          referenceId: `PO-INW-${Date.now()}`,
          actorUid: currentUser.id,
          actorName: currentUser.staffName,
          notes: `Wholesale Inward Batch Intake (${qty} units)`,
        });
      }

      // Refresh variants
      const all = await variantRepo.getAllVariants();
      setVariants(all);
      setInwardDeltas({});
      alert(`Successfully saved inward movements for ${entries.length} variants!`);
    } catch (err) {
      console.error(err);
      alert('Failed to save inward batch.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-slate-950 overflow-y-auto">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Style × Size × Color 2D Stock Matrix & Inward Grid
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Rapid multi-dimensional stock intake and thermal hang-tag printing for fashion shipments
          </p>
        </div>

        {/* Style Selector & Inward Save */}
        <div className="flex items-center gap-3">
          <select
            value={selectedStyleId}
            onChange={e => setSelectedStyleId(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-medium"
          >
            {styles.map(s => (
              <option key={s.id} value={s.id}>
                {s.brand} - {s.name} ({s.category} / {s.hsnCode})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveInwardBatch}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Post Inward Batch'}</span>
          </button>
        </div>
      </div>

      {/* Style Metadata Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-500 text-[11px] block">Parent Style Name</span>
          <strong className="text-slate-200 text-sm">{activeStyle.name}</strong>
        </div>
        <div>
          <span className="text-slate-500 text-[11px] block">Brand & Category</span>
          <strong className="text-slate-200">{activeStyle.brand} ({activeStyle.category})</strong>
        </div>
        <div>
          <span className="text-slate-500 text-[11px] block">HSN & Statutory Slab</span>
          <strong className="text-indigo-400 font-mono">HSN {activeStyle.hsnCode} (Chapters 61/62)</strong>
        </div>
        <div>
          <span className="text-slate-500 text-[11px] block">Fabric Composition</span>
          <strong className="text-slate-200">{activeStyle.fabricComposition}</strong>
        </div>
      </div>

      {/* 2D Matrix Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-850 border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                <th className="py-3 px-4 w-44">Color / Shade</th>
                {distinctSizes.map(size => (
                  <th key={size} className="py-3 px-4 text-center min-w-[140px]">
                    Size {size}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {distinctColors.map(color => {
                const colorVariants = styleVariants.filter(v => v.color === color);
                const colorHex = colorVariants[0]?.colorHex || '#64748b';

                return (
                  <tr key={color} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0"
                          style={{ backgroundColor: colorHex }}
                        />
                        <span>{color}</span>
                      </div>
                    </td>

                    {distinctSizes.map(size => {
                      const variant = styleVariants.find(v => v.color === color && v.size === size);

                      if (!variant) {
                        return (
                          <td key={size} className="py-3 px-4 text-center text-slate-600 font-mono text-[11px]">
                            —
                          </td>
                        );
                      }

                      const inwardQty = inwardDeltas[variant.id] || 0;
                      const isLowStock = variant.stockOnHand <= 3;

                      return (
                        <td key={size} className="py-3 px-3 text-center bg-slate-950/40 border-l border-slate-800/40">
                          <div className="flex flex-col items-center gap-1.5">
                            {/* Current Stock Tag */}
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                  variant.stockOnHand <= 0
                                    ? 'bg-red-950/80 text-red-400 border border-red-800'
                                    : isLowStock
                                    ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                                    : 'bg-slate-800 text-emerald-400 border border-slate-700'
                                }`}
                              >
                                {variant.stockOnHand} On Hand
                              </span>

                              {/* Print Sticker Button */}
                              <button
                                type="button"
                                onClick={() => setTagModalVariant(variant)}
                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-indigo-400 cursor-pointer"
                                title="Print 203 DPI Thermal Hang-Tag"
                              >
                                <Tag className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Inward Delta Input */}
                            <div className="flex items-center gap-1 w-full max-w-[100px]">
                              <span className="text-slate-500 text-[11px]">+</span>
                              <input
                                type="number"
                                min={0}
                                placeholder="Inward"
                                value={inwardQty || ''}
                                onChange={e => handleDeltaChange(variant.id, Number(e.target.value))}
                                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded px-2 py-1 text-center font-mono text-xs text-white"
                              />
                            </div>

                            <span className="text-[10px] font-mono text-slate-400">
                              ₹{variant.baseSellingPrice}
                            </span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hang Tag Generator Modal */}
      {tagModalVariant && (
        <ThermalHangTagModal
          isOpen={Boolean(tagModalVariant)}
          onClose={() => setTagModalVariant(null)}
          variant={tagModalVariant}
          store={store}
        />
      )}
    </div>
  );
};
