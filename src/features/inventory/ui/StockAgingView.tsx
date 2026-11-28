import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle, Search, RefreshCw, BarChart2 } from 'lucide-react';
import { ApparelVariant, StockMovement } from '../../../entities/apparel/model/types';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { UserProfile } from '../../../entities/store/model/types';

interface StockAgingViewProps {
  currentUser: UserProfile;
}

export const StockAgingView: React.FC<StockAgingViewProps> = ({ currentUser }) => {
  const { variantRepo, inventoryRepo } = useRepositories();
  const [variants, setVariants] = useState<ApparelVariant[]>([]);
  const [recentMovements, setRecentMovements] = useState<StockMovement[]>([]);
  const [filterThreshold, setFilterThreshold] = useState<number>(0); // 0 = all, 30, 60, 90
  const [auditVariantId, setAuditVariantId] = useState<string | null>(null);
  const [auditPhysicalCount, setAuditPhysicalCount] = useState<number>(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const vars = await variantRepo.getAllVariants();
    setVariants(vars);
    const movs = await inventoryRepo.getStockMovements(undefined, 20);
    setRecentMovements(movs);
  };

  const getDaysSinceInward = (inwardDate?: string) => {
    if (!inwardDate) return 15;
    const diffMs = Date.now() - new Date(inwardDate).getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  };

  const filteredVariants = variants.filter(v => {
    if (filterThreshold === 0) return true;
    const days = getDaysSinceInward(v.inwardDate);
    return days >= filterThreshold;
  });

  const handlePostAuditCount = async (variant: ApparelVariant) => {
    const delta = auditPhysicalCount - variant.stockOnHand;
    if (delta === 0) {
      alert('Physical count matches system stock on hand.');
      setAuditVariantId(null);
      return;
    }

    await variantRepo.updateStockOnHand(variant.id, delta);
    await inventoryRepo.recordStockMovement({
      variantId: variant.id,
      movementType: delta < 0 ? 'damage' : 'stocktake',
      quantityDelta: delta,
      referenceId: `AUDIT-${Date.now()}`,
      actorUid: currentUser.id,
      actorName: currentUser.staffName,
      notes: `Physical Cycle Audit: Was ${variant.stockOnHand}, verified at ${auditPhysicalCount} (Shrinkage delta: ${delta})`,
    });

    setAuditVariantId(null);
    loadData();
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-slate-950 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Apparel Dead-Stock Aging & Shrinkage Cycle Audits
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated 30/60/90-day aging flags to prevent dead capital and track shrinkage ledgers
          </p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilterThreshold(0)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              filterThreshold === 0 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Stock
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(30)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              filterThreshold === 30 ? 'bg-amber-600 text-white' : 'text-amber-400 hover:text-amber-300'
            }`}
          >
            &gt; 30 Days Aging
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(60)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              filterThreshold === 60 ? 'bg-orange-600 text-white' : 'text-orange-400 hover:text-orange-300'
            }`}
          >
            &gt; 60 Days Aging
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(90)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              filterThreshold === 90 ? 'bg-red-600 text-white' : 'text-red-400 hover:text-red-300'
            }`}
          >
            &gt; 90 Days (Critical Markdown)
          </button>
        </div>
      </div>

      {/* Main Grid & Ledger view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Aging Catalog Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-5 py-3.5 bg-slate-850 border-b border-slate-800 flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200">
              Aging Garment SKUs ({filteredVariants.length} items)
            </span>
            <button
              type="button"
              onClick={loadData}
              className="text-slate-400 hover:text-indigo-400 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 uppercase text-[10px] font-semibold border-b border-slate-800">
                  <th className="py-2.5 px-4">Garment SKU</th>
                  <th className="py-2.5 px-3">Size/Color</th>
                  <th className="py-2.5 px-3 text-center">Stock</th>
                  <th className="py-2.5 px-3 text-center">Aging Days</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-center">Cycle Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredVariants.map(v => {
                  const days = getDaysSinceInward(v.inwardDate);
                  const isAuditOpen = auditVariantId === v.id;

                  let badgeColor = 'bg-slate-800 text-slate-300 border-slate-700';
                  if (days >= 90) badgeColor = 'bg-red-950/80 text-red-400 border-red-800';
                  else if (days >= 60) badgeColor = 'bg-orange-950/80 text-orange-400 border-orange-800';
                  else if (days >= 30) badgeColor = 'bg-amber-950/80 text-amber-400 border-amber-800';

                  return (
                    <tr key={v.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-100">{v.styleName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{v.sku}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {v.size} / {v.color}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold font-mono text-slate-100">
                        {v.stockOnHand}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border font-mono ${badgeColor}`}>
                          {days} Days
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-200">
                        ₹{v.baseSellingPrice}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {isAuditOpen ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={auditPhysicalCount}
                              onChange={e => setAuditPhysicalCount(Number(e.target.value))}
                              className="w-14 bg-slate-950 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-white text-center font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => handlePostAuditCount(v)}
                              className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setAuditVariantId(null)}
                              className="px-1 text-slate-400 hover:text-slate-200 text-xs"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setAuditVariantId(v.id);
                              setAuditPhysicalCount(v.stockOnHand);
                            }}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded text-[10px] font-semibold border border-slate-750 cursor-pointer"
                          >
                            Count
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Immutable Stock Movements Ledger */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
          <div className="px-5 py-3.5 bg-slate-850 border-b border-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-200">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span>Immutable Stock Movement Ledger</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto max-h-[600px] space-y-2.5">
            {recentMovements.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500">
                No stock movements logged yet.
              </div>
            ) : (
              recentMovements.map(m => {
                const isPositive = m.quantityDelta > 0;
                return (
                  <div
                    key={m.id}
                    className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-200 uppercase tracking-wide text-[10px] bg-slate-800 px-1.5 py-0.2 rounded">
                        {m.movementType}
                      </span>
                      <span className={`font-mono font-bold text-xs ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? `+${m.quantityDelta}` : m.quantityDelta} Units
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 truncate">
                      Ref: <span className="font-mono text-slate-300">{m.referenceId}</span>
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                      <span>By: {m.actorName}</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
