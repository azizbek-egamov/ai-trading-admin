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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            Global Buxgalteriya va Audit Jurnali (Super Admin Ledger)
          </h2>
          <span className="text-xs font-medium text-[#7e95b7] font-mono">
            Butun platformadagi barcha investor va treyder tranzaksiyalarining o‘zgarmas tarixi
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#080d1a] px-4 py-2 text-xs font-bold text-cyan-300 font-mono shadow-inner">
          Yozuvlar: {ledgers.length} ta
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Foydalanuvchi, pool yoki tavsif..."
            className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-xs font-bold text-white placeholder-[#5d7396] focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
          />
        </div>

        <select
          value={txType}
          onChange={(e) => setTxType(e.target.value)}
          className="rounded-2xl border border-white/15 bg-[#080d1a] px-4 py-3 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
        >
          <option value="" className="bg-[#080d1a] text-white">Barcha turlar</option>
          <option value="DEPOSIT" className="bg-[#080d1a] text-white">DEPOSIT</option>
          <option value="WALLET_TOPUP" className="bg-[#080d1a] text-white">WALLET_TOPUP</option>
          <option value="ALLOCATE" className="bg-[#080d1a] text-white">ALLOCATE</option>
          <option value="DEALLOCATE" className="bg-[#080d1a] text-white">DEALLOCATE</option>
          <option value="WITHDRAWAL" className="bg-[#080d1a] text-white">WITHDRAWAL</option>
          <option value="PROFIT_SHARE" className="bg-[#080d1a] text-white">PROFIT_SHARE</option>
          <option value="LOSS_SHARE" className="bg-[#080d1a] text-white">LOSS_SHARE</option>
          <option value="TRADER_COMMISSION" className="bg-[#080d1a] text-white">TRADER_COMMISSION</option>
          <option value="REFERRAL_BONUS" className="bg-[#080d1a] text-white">REFERRAL_BONUS</option>
          <option value="ADMIN_ADJUSTMENT" className="bg-[#080d1a] text-white">ADMIN_ADJUSTMENT</option>
          <option value="POOL_LIQUIDATION" className="bg-[#080d1a] text-white">POOL_LIQUIDATION</option>
        </select>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-white/10 bg-[#080d1a] uppercase tracking-wider text-[#8fa2c6] font-mono text-[11px]">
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
            <tbody className="divide-y divide-white/5 font-medium text-[#d6e3f8]">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.04] transition">
                  <td className="py-4 px-5 text-[#7e95b7] font-mono">
                    {new Date(l.created_at).toLocaleString('uz-UZ')}
                  </td>
                  <td className="py-4 px-5">
                    <strong className="text-white block">{l.user_name || '—'}</strong>
                    <span className="text-[10px] text-[#7e95b7] font-mono">{l.user_phone}</span>
                  </td>
                  <td className="py-4 px-5 text-amber-300 font-semibold font-mono">
                    {l.pool_name || 'Hamyon'}
                  </td>
                  <td className="py-4 px-5">
                    <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-1 text-[10px] font-bold uppercase text-cyan-300 font-mono">
                      {l.tx_type}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono font-bold">
                    <span className={parseFloat(l.amount_usd) >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {parseFloat(l.amount_usd) >= 0 ? '+' : ''}${l.amount_usd}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono text-white font-bold">${l.balance_after_usd}</td>
                  <td className="py-4 px-5 text-[#a3b8d8]">{l.description}</td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#7e95b7] font-mono">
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
