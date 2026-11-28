import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { TransactionLedger } from '../types';
import { Search } from 'lucide-react';

export const AuditLedgerPage: React.FC = () => {
  const [ledgers, setLedgers] = useState<TransactionLedger[]>([]);
  const [search, setSearch] = useState('');
  const [txType, setTxType] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLedgers = async () => {
    try {
      const url = txType ? `/billing/admin/ledger/?tx_type=${txType}` : '/billing/admin/ledger/';
      const res = await api.get(url);
      setLedgers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedgers();
  }, [txType]);

  const filtered = ledgers.filter((l) =>
    l.description.toLowerCase().includes(search.toLowerCase()) ||
    l.tx_type.toLowerCase().includes(search.toLowerCase()) ||
    (l.user_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.pool_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            Global Buxgalteriya va Audit Jurnali (Super Admin Ledger)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Butun platformadagi barcha investor va treyder tranzaksiyalarining o‘zgarmas tarixi
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-amber-800 font-mono shadow-xs">
          Yozuvlar: {ledgers.length} ta
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Foydalanuvchi, pool yoki tavsif..."
            className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-xs font-bold text-slate-900 placeholder-slate-400 focus:border-amber-500 focus:outline-none shadow-xs"
          />
        </div>

        <select
          value={txType}
          onChange={(e) => setTxType(e.target.value)}
          className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none shadow-xs"
        >
          <option value="">Barcha turlar</option>
          <option value="DEPOSIT">DEPOSIT</option>
          <option value="WALLET_TOPUP">WALLET_TOPUP</option>
          <option value="ALLOCATE">ALLOCATE</option>
          <option value="DEALLOCATE">DEALLOCATE</option>
          <option value="WITHDRAWAL">WITHDRAWAL</option>
          <option value="PROFIT_SHARE">PROFIT_SHARE</option>
          <option value="LOSS_SHARE">LOSS_SHARE</option>
          <option value="TRADER_COMMISSION">TRADER_COMMISSION</option>
          <option value="REFERRAL_BONUS">REFERRAL_BONUS</option>
          <option value="ADMIN_ADJUSTMENT">ADMIN_ADJUSTMENT</option>
          <option value="POOL_LIQUIDATION">POOL_LIQUIDATION</option>
        </select>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-4 px-5">Sana & Vaqt</th>
                <th className="py-4 px-5">Foydalanuvchi</th>
                <th className="py-4 px-5">Pool / Hamyon</th>
                <th className="py-4 px-5">Turi</th>
                <th className="py-4 px-5">Summa (USD)</th>
                <th className="py-4 px-5">Balans</th>
                <th className="py-4 px-5">Tavsif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50 transition">
                  <td className="py-4 px-5 text-slate-500 font-mono">
                    {new Date(l.created_at).toLocaleString('uz-UZ')}
                  </td>
                  <td className="py-4 px-5">
                    <strong className="text-slate-900 block">{l.user_name || '—'}</strong>
                    <span className="text-[10px] text-slate-500 font-mono">{l.user_phone}</span>
                  </td>
                  <td className="py-4 px-5 text-amber-700 font-semibold">
                    {l.pool_name || 'Hamyon'}
                  </td>
                  <td className="py-4 px-5">
                    <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[10px] font-black uppercase text-slate-700">
                      {l.tx_type}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono font-bold">
                    <span className={parseFloat(l.amount_usd) >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {parseFloat(l.amount_usd) >= 0 ? '+' : ''}${l.amount_usd}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono text-slate-900 font-bold">${l.balance_after_usd}</td>
                  <td className="py-4 px-5 text-slate-600">{l.description}</td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                    Yozuvlar topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
