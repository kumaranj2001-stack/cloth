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
    <div className="flex-1 flex flex-col p-6 bg-slate-50 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Apparel Dead-Stock Aging & Shrinkage Cycle Audits
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Automated 30/60/90-day aging flags to prevent dead capital and track shrinkage ledgers
          </p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold shadow-2xs">
          <button
            type="button"
            onClick={() => setFilterThreshold(0)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
              filterThreshold === 0 ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Stock
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(30)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
              filterThreshold === 30 ? 'bg-amber-600 text-white shadow-xs' : 'text-amber-700 hover:text-amber-900'
            }`}
          >
            &gt; 30 Days Aging
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(60)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
              filterThreshold === 60 ? 'bg-orange-600 text-white shadow-xs' : 'text-orange-700 hover:text-orange-900'
            }`}
          >
            &gt; 60 Days Aging
          </button>
          <button
            type="button"
            onClick={() => setFilterThreshold(90)}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
              filterThreshold === 90 ? 'bg-red-600 text-white shadow-xs' : 'text-red-700 hover:text-red-900'
            }`}
          >
            &gt; 90 Days (Critical)
          </button>
        </div>
      </div>

      {/* Main Grid & Ledger view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Aging Catalog Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-800">
              Aging Garment SKUs ({filteredVariants.length} items)
            </span>
            <button
              type="button"
              onClick={loadData}
              className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer font-medium transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-2.5 px-4">Garment SKU</th>
                  <th className="py-2.5 px-3">Size/Color</th>
                  <th className="py-2.5 px-3 text-center">Stock</th>
                  <th className="py-2.5 px-3 text-center">Aging Days</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-center">Cycle Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredVariants.map(v => {
                  const days = getDaysSinceInward(v.inwardDate);
                  const isAuditOpen = auditVariantId === v.id;

                  let badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
                  if (days >= 90) badgeColor = 'bg-red-50 text-red-700 border-red-200';
                  else if (days >= 60) badgeColor = 'bg-orange-50 text-orange-700 border-orange-200';
                  else if (days >= 30) badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-slate-900">{v.styleName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{v.sku}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {v.size} / {v.color}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold font-mono text-slate-900">
                        {v.stockOnHand}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border font-mono ${badgeColor}`}>
                          {days} Days
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹{v.baseSellingPrice}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {isAuditOpen ? (
                          <div className="flex items-center gap-1 justify-center">
                            <input
                              type="number"
                              min={0}
                              value={auditPhysicalCount}
                              onChange={e => setAuditPhysicalCount(Number(e.target.value))}
                              className="w-14 bg-white border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-slate-900 text-center font-mono focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handlePostAuditCount(v)}
                              className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setAuditVariantId(null)}
                              className="px-1 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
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
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-indigo-700 rounded-lg text-[10px] font-bold border border-slate-200 cursor-pointer transition-colors"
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
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col">
          <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-800">
            <BarChart2 className="w-4 h-4 text-emerald-600" />
            <span>Immutable Stock Movement Ledger</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto max-h-[600px] space-y-2.5 bg-white">
            {recentMovements.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                No stock movements logged yet.
              </div>
            ) : (
              recentMovements.map(m => {
                const isPositive = m.quantityDelta > 0;
                return (
                  <div
                    key={m.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700 uppercase tracking-wide text-[10px] bg-white border border-slate-200 px-1.5 py-0.2 rounded">
                        {m.movementType}
                      </span>
                      <span className={`font-mono font-bold text-xs ${isPositive ? 'text-emerald-700' : 'text-red-600'}`}>
                        {isPositive ? `+${m.quantityDelta}` : m.quantityDelta} Units
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 truncate">
                      Ref: <span className="font-mono text-slate-700 font-semibold">{m.referenceId}</span>
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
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
