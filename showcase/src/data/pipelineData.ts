export const REPO_URL = 'https://github.com/Chresko08/banking-medallion-lakehouse';

export type DayKey = 'DAY_0' | 'DAY_1' | 'DAY_2';

export interface TableCountRow {
  layer: 'Bronze' | 'Silver' | 'Gold';
  table: string;
  day0: number;
  day1: number;
  day2: number;
  highlight?: string;
}

export const TABLE_COUNTS: TableCountRow[] = [
  { layer: 'Bronze', table: 'bronze_accounts', day0: 480, day1: 495, day2: 510, highlight: '+15 delta rows/day' },
  { layer: 'Bronze', table: 'bronze_customers', day0: 368, day1: 383, day2: 398, highlight: '+15 delta rows/day' },
  { layer: 'Bronze', table: 'bronze_transactions', day0: 12985, day1: 12985, day2: 12985, highlight: 'Raw interleaved txns' },
  { layer: 'Bronze', table: 'bronze_loanpayments', day0: 1138, day1: 1138, day2: 1138 },
  { layer: 'Bronze', table: 'bronze_cards', day0: 336, day1: 336, day2: 336 },
  { layer: 'Bronze', table: 'bronze_loans', day0: 110, day1: 110, day2: 110 },
  { layer: 'Silver', table: 'accounts_scd2', day0: 480, day1: 490, day2: 499, highlight: 'SCD Type 2 versions' },
  { layer: 'Silver', table: 'customers_scd2', day0: 368, day1: 380, day2: 392, highlight: 'SCD Type 2 versions' },
  { layer: 'Silver', table: 'silver_accounts', day0: 480, day1: 482, day2: 484, highlight: 'Active latest state' },
  { layer: 'Silver', table: 'silver_transactions', day0: 9575, day1: 9575, day2: 9575, highlight: 'Partitioned & clean' },
  { layer: 'Silver', table: 'quarantine_txns', day0: 3585, day1: 3585, day2: 3585, highlight: '4 DQ rules isolated' },
  { layer: 'Gold', table: 'gold_card_adoption', day0: 368, day1: 370, day2: 372, highlight: 'Tracks new customers' },
  { layer: 'Gold', table: 'gold_dormant_accounts', day0: 104, day1: 103, day2: 103, highlight: 'Excludes closed accts (-1)' },
  { layer: 'Gold', table: 'gold_branch_performance', day0: 8, day1: 8, day2: 8 },
  { layer: 'Gold', table: 'gold_loan_portfolio_health', day0: 8, day1: 8, day2: 8 },
  { layer: 'Gold', table: 'gold_product_revenue', day0: 5, day1: 5, day2: 5 },
  { layer: 'Gold', table: 'gold_suspicious_high_value', day0: 6, day1: 6, day2: 6, highlight: '£50k+ alerts' },
  { layer: 'Gold', table: 'gold_top_customers', day0: 5, day1: 5, day2: 5 },
];

export const DAY_SUMMARIES: Record<
  DayKey,
  {
    label: string;
    subtitle: string;
    sourceFile: string;
    narrative: string;
    totalBronze: number;
    scd2Versions: number;
    activeAccounts: number;
    dormantAccounts: number;
    cardCustomers: number;
  }
> = {
  DAY_0: {
    label: 'Day 0 — Initial Seed',
    subtitle: 'Full historical baseline load across 10 banking entities',
    sourceFile: 'day0_interleaved.txt (1.1 MB)',
    narrative:
      'Ingests 15,470 raw records from interleaved pipe-delimited blocks. The Silver quarantine gate immediately catches 3,585 rule violations while 9,575 clean transactions flow into partitioned Gold datamarts.',
    totalBronze: 15470,
    scd2Versions: 848,
    activeAccounts: 480,
    dormantAccounts: 104,
    cardCustomers: 368,
  },
  DAY_1: {
    label: 'Day 1 — Delta Batch 1',
    subtitle: '+15 customer & +15 account incremental changes',
    sourceFile: 'day1_interleaved.txt (3.5 KB)',
    narrative:
      'dbt Snapshots detect attribute changes (KYC status, balances, segments) and append +22 new SCD2 version rows without overwriting history. Active dormant alerts drop from 104 to 103 as an account reactivates.',
    totalBronze: 15500,
    scd2Versions: 870,
    activeAccounts: 482,
    dormantAccounts: 103,
    cardCustomers: 370,
  },
  DAY_2: {
    label: 'Day 2 — Delta Batch 2',
    subtitle: 'Second incremental batch with replay-safe deduplication',
    sourceFile: 'day2_interleaved.txt (3.5 KB)',
    narrative:
      'Another +30 incremental Bronze records land safely via SHA-256 hashing and batch-idempotent deletes. SCD2 reaches 891 historical versions while all 19 dbt data quality tests pass with zero errors.',
    totalBronze: 15530,
    scd2Versions: 891,
    activeAccounts: 484,
    dormantAccounts: 103,
    cardCustomers: 372,
  },
};

export const QUARANTINE_RULES = [
  {
    code: 'OVERDRAFT_VIOLATION',
    count: 2789,
    pct: 77.8,
    description: 'Post-transaction balance breaches the account type overdraft limit.',
  },
  {
    code: 'INVALID_TXN_DATE',
    count: 786,
    pct: 21.9,
    description: 'Transaction timestamp falls before account open date or after close date.',
  },
  {
    code: 'CURRENCY_MISMATCH',
    count: 10,
    pct: 0.3,
    description: 'Transaction currency conflicts with the linked account base currency.',
  },
  {
    code: 'DUPLICATE_TXN',
    count: 0,
    pct: 0,
    description: 'Duplicate TransactionID within the ingested batch (active guard).',
  },
];

export const BRANCH_PERFORMANCE = [
  { branch: 'Camden High Street', region: 'London', accounts: 67, transactions: 1423, volume: 2377672.52, inflow: 1266739.28, outflow: 1110933.24 },
  { branch: 'Bristol Harbourside', region: 'South West', accounts: 68, transactions: 1447, volume: 1968468.2, inflow: 776727.88, outflow: 1191740.32 },
  { branch: 'Edinburgh Princes St', region: 'Scotland', accounts: 59, transactions: 1140, volume: 1715789.03, inflow: 792490.74, outflow: 923298.29 },
  { branch: 'Manchester Piccadilly', region: 'North West', accounts: 66, transactions: 1184, volume: 1701288.55, inflow: 749383.34, outflow: 951905.21 },
  { branch: 'Birmingham New St', region: 'West Midlands', accounts: 66, transactions: 1264, volume: 1688640.74, inflow: 703172.63, outflow: 985468.11 },
  { branch: 'Leeds City Centre', region: 'Yorkshire', accounts: 52, transactions: 1078, volume: 1467881.23, inflow: 605890.66, outflow: 861990.57 },
  { branch: 'Cardiff Bay', region: 'Wales', accounts: 58, transactions: 997, volume: 1430505.28, inflow: 585213.43, outflow: 845291.85 },
  { branch: 'Newcastle Quayside', region: 'North East', accounts: 48, transactions: 1042, volume: 1396588.22, inflow: 577298.41, outflow: 819289.81 },
];

export const PRODUCT_REVENUE = [
  { name: 'BusinessChecking', accounts: 115, transactions: 2383, volume: 3475088.25, sharePct: 25.28, color: '#FACC15' },
  { name: 'CD-12Month', accounts: 102, transactions: 1949, volume: 2847449.23, sharePct: 20.71, color: '#38BDF8' },
  { name: 'Savings', accounts: 100, transactions: 1912, volume: 2677437.54, sharePct: 19.48, color: '#34D399' },
  { name: 'Checking', accounts: 86, transactions: 1665, volume: 2509487.3, sharePct: 18.26, color: '#A78BFA' },
  { name: 'MoneyMarket', accounts: 81, transactions: 1666, volume: 2237371.45, sharePct: 16.28, color: '#F59E0B' },
];

export const LOAN_HEALTH = [
  { branch: 'Leeds City Centre', region: 'Yorkshire', totalLoans: 8, principal: 598433.63, atRisk: 2, delinquencyPct: 25.0, tier: 'HIGH_RISK' },
  { branch: 'Newcastle Quayside', region: 'North East', totalLoans: 15, principal: 826501.65, atRisk: 3, delinquencyPct: 20.0, tier: 'HIGH_RISK' },
  { branch: 'Bristol Harbourside', region: 'South West', totalLoans: 11, principal: 1029263.07, atRisk: 2, delinquencyPct: 18.18, tier: 'HIGH_RISK' },
  { branch: 'Camden High Street', region: 'London', totalLoans: 13, principal: 1980647.78, atRisk: 2, delinquencyPct: 15.38, tier: 'HIGH_RISK' },
  { branch: 'Edinburgh Princes St', region: 'Scotland', totalLoans: 15, principal: 1821967.58, atRisk: 2, delinquencyPct: 13.33, tier: 'MEDIUM_RISK' },
  { branch: 'Cardiff Bay', region: 'Wales', totalLoans: 16, principal: 3301964.23, atRisk: 2, delinquencyPct: 12.5, tier: 'MEDIUM_RISK' },
  { branch: 'Birmingham New St', region: 'West Midlands', totalLoans: 14, principal: 1481817.74, atRisk: 1, delinquencyPct: 7.14, tier: 'MEDIUM_RISK' },
  { branch: 'Manchester Piccadilly', region: 'North West', totalLoans: 18, principal: 3223418.73, atRisk: 1, delinquencyPct: 5.56, tier: 'MEDIUM_RISK' },
];

export const CARD_ADOPTION = [
  { segment: 'No Card Holding', count: 201, pct: 54.0, action: 'Target Debit & Credit', color: '#94A3B8' },
  { segment: 'Credit Only', count: 63, pct: 16.9, action: 'Retain & Engage', color: '#38BDF8' },
  { segment: 'Debit Only', count: 59, pct: 15.9, action: 'Credit Cross-Sell (32 High Priority)', color: '#F59E0B' },
  { segment: 'Multi-Product Adopter', count: 49, pct: 13.2, action: 'VIP Retention', color: '#34D399' },
];

export const PROOF_SCREENSHOTS = [
  {
    id: 'bq-datasets',
    title: 'BigQuery Medallion Datasets (28 Tables)',
    subtitle: 'Bronze, Silver (SCD2 + Quarantine), and Gold datasets in GCP BigQuery',
    path: `${import.meta.env.BASE_URL}screenshots/bq-datasets.png`,
    fileHint: 'showcase/public/screenshots/bq-datasets.png',
    verifiedNote: '10 Bronze + 10 Silver + 8 Gold tables verified via compare_daily_counts.py',
  },
  {
    id: 'bq-gold-kpis',
    title: 'Gold KPI Query Preview (Non-PII)',
    subtitle: 'gold_branch_performance & gold_product_revenue live output',
    path: `${import.meta.env.BASE_URL}screenshots/bq-gold-kpis.png`,
    fileHint: 'showcase/public/screenshots/bq-gold-kpis.png',
    verifiedNote: '£13.75M total clean transaction volume across 8 UK branches',
  },
  {
    id: 'dbt-tests',
    title: 'dbt Snapshots & Automated Data Tests',
    subtitle: '100% pass rate across uniqueness, not-null, and SCD2 integrity checks',
    path: `${import.meta.env.BASE_URL}screenshots/dbt-tests-pass.png`,
    fileHint: 'showcase/public/screenshots/dbt-tests-pass.png',
    verifiedNote: 'PASS=19 WARN=0 ERROR=0 across Silver & Gold layers',
  },
];
