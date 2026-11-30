export interface UserPositionSummary {
  id: number;
  pool_id: number;
  pool_name: string;
  pool_type: 'MASTER' | 'TRADER';
  pool_status: 'PENDING_APPROVAL' | 'ACTIVE' | 'FROZEN' | 'SUSPENDED';
  trader_name: string;
  current_nav: string;
  units: string;
  current_value_usd: string;
  total_deposited_usd: string;
  total_withdrawn_usd: string;
  total_profit_earned_usd: string;
  referral_earnings_usd: string;
}

export interface ManagedPoolSummary {
  id: number;
  name: string;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'FROZEN' | 'SUSPENDED';
  current_nav: string;
  total_equity_usd: string;
  total_units: string;
  total_investors_count: number;
  xf_fee_percent: string;
  trader_fee_percent: string;
  is_accepting_investments: boolean;
  is_trading_enabled: boolean;
  total_trader_earned_usd: string;
}

export interface AdminUser {
  id: number;
  phone: string;
  full_name: string;
  role: 'ADMIN' | 'INVESTOR' | 'TRADER';
  referral_code: string;
  referred_by_name?: string;
  xp_points: number;
  wallet_balance_usd?: string;
  is_withdrawal_frozen?: boolean;
  is_active?: boolean;
  admin_notes?: string;
  is_2fa_enabled?: boolean;
  units?: string;
  current_value_usd?: string;
  total_deposited_usd?: string;
  total_withdrawn_usd?: string;
  total_profit_earned_usd?: string;
  referral_earnings_usd?: string;
  is_onboarded?: boolean;
  onboarding_goal?: string;
  investment_plan_usd?: string | number;
  investment_strategy?: string;
  risk_tolerance?: string;
  experience_level?: string;
  onboarding_answers?: Record<string, any>;
  onboarded_at?: string;
  positions?: UserPositionSummary[];
  managed_pool?: ManagedPoolSummary | null;
  created_at?: string;
}

export interface InvestmentPool {
  id: number;
  name: string;
  pool_type: 'MASTER' | 'TRADER';
  trader?: number | null;
  trader_name: string;
  trader_phone?: string;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'FROZEN' | 'SUSPENDED';
  description: string;
  trading_style: string;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  mt5_login?: string;
  mt5_investor_password?: string;
  mt5_server?: string;
  xf_fee_percent: string;
  trader_fee_percent: string;
  min_investment_usd: string;
  max_equity_cap_usd: string;
  max_pool_capacity_usd?: string;
  collection_status?: 'COLLECTING' | 'TRADING' | 'SETTLED';
  collection_deadline?: string | null;
  current_round_number?: number;
  is_accepting_investments: boolean;
  is_trading_enabled: boolean;
  current_nav: string;
  nav_high_water_mark: string;
  total_units: string;
  total_equity_usd: string;
  high_water_mark: string;
  total_gross_profit_usd: string;
  total_xf_earned_usd: string;
  total_trader_earned_usd: string;
  total_investors_count: number;
  roi_percent: string;
  created_at?: string;
  updated_at: string;
}

export interface InvestorPosition {
  id: number;
  user: AdminUser;
  pool_id: number;
  pool_name: string;
  units: string;
  current_value_usd: string;
  total_deposited_usd: string;
  total_withdrawn_usd: string;
  total_profit_earned_usd: string;
  referral_earnings_usd: string;
  updated_at: string;
}

export interface TradeSession {
  id: number;
  pool_id: number;
  pool_name: string;
  session_id: string;
  deal_ticket?: string;
  trader_type: 'XF' | 'EXTERNAL';
  trader_name?: string;
  gross_profit_usd: string;
  xf_share_usd: string;
  trader_share_usd: string;
  investors_share_usd: string;
  nav_before: string;
  nav_after: string;
  hwm_before: string;
  hwm_after: string;
  total_units_snapshot: string;
  notes: string;
  created_at: string;
}

export interface DepositRequest {
  id: number;
  deposit_id: string;
  user_name: string;
  user_phone: string;
  target_pool_id?: number | null;
  target_pool_name?: string;
  credit_to_wallet: boolean;
  amount_uzs: string;
  amount_usd: string;
  units_credited: string;
  card_used: string;
  receipt_image?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  admin_notes: string;
  created_at: string;
  resolved_at?: string;
}

export interface WithdrawalRequest {
  id: number;
  withdrawal_id: string;
  user_name: string;
  user_phone: string;
  source_pool_id?: number | null;
  source_pool_name?: string;
  from_wallet: boolean;
  amount_usd: string;
  amount_uzs: string;
  units_to_redeem: string;
  target_card_number: string;
  target_card_holder: string;
  status: 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';
  admin_notes: string;
  created_at: string;
  resolved_at?: string;
}

export interface PropExam {
  id: number;
  exam_id: string;
  user_name: string;
  user_phone: string;
  fee_uzs: string;
  card_info_used: string;
  receipt_image?: string;
  status: 'PENDING_PAYMENT_APPROVAL' | 'ACTIVE' | 'PASSED' | 'FAILED' | 'REJECTED';
  mt5_login: string;
  mt5_password: string;
  mt5_server: string;
  demo_balance_usd: string;
  current_equity_usd: string;
  highest_equity_usd: string;
  target_profit_percent: string;
  max_loss_percent: string;
  daily_loss_percent: string;
  failure_reason?: string;
  certificate_url?: string;
  admin_notes: string;
  created_at: string;
  activated_at?: string;
  completed_at?: string;
}

export interface P2PCardSetting {
  id: number;
  card_number: string;
  card_holder: string;
  bank_name: string;
  payment_type?: string;
  exchange_rate_usd_uzs: string;
  auto_sync_cbu: boolean;
  cbu_spread_uzs: string;
  last_cbu_sync?: string;
  is_active: boolean;
  updated_at: string;
  methods?: P2PCardSetting[];
}

export interface TransactionLedger {
  id: number;
  user_name?: string;
  user_phone?: string;
  pool_id?: number | null;
  pool_name?: string;
  tx_type: string;
  amount_usd: string;
  amount_uzs: string;
  units_delta: string;
  balance_after_usd: string;
  description: string;
  created_at: string;
}

export interface NAVHistoryPoint {
  date: string;
  nav: number;
}
