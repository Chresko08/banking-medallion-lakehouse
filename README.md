# Enterprise Banking Data Lakehouse & Analytics Platform

[![GCP BigQuery](https://img.shields.io/badge/Google_Cloud-BigQuery-blue?logo=google-cloud)](https://cloud.google.com/bigquery)
[![dbt-BigQuery](https://img.shields.io/badge/dbt-1.13-orange?logo=dbt)](https://www.getdbt.com/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-brightgreen?logo=python)](https://www.python.org/)
[![Architecture](https://img.shields.io/badge/Architecture-Medallion-purple)]()
[![License](https://img.shields.io/badge/License-Proprietary-red)]()

A robust, enterprise-grade, medallion-architecture banking data pipeline on Google Cloud Platform. This platform ingests multi-day interleaved hierarchical banking records, applies deterministic deduplication, tracks historical changes with **SCD Type 2**, quarantines erroneous transactions via an automated data-quality gate, and materializes high-value **Gold KPI datamarts** for Anti-Money Laundering (AML), branch performance, credit risk, and customer lifetime value.

> **Interactive Showcase Website**: [https://chresko08.github.io/banking-medallion-lakehouse/](https://chresko08.github.io/banking-medallion-lakehouse/)

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [End-to-End Architecture](#end-to-end-architecture)
3. [Repository Structure](#repository-structure)
4. [Medallion Lakehouse Layers](#medallion-lakehouse-layers)
   - [Bronze Layer: Ingestion & Deduplication](#1-bronze-layer-ingestion--raw-storage)
   - [Silver Layer: Cleansing, SCD2 & Quarantine](#2-silver-layer-cleansing-scd2--quarantine)
   - [Gold Layer: Executive KPIs & Analytics](#3-gold-layer-executive-kpis--analytics)
5. [Automated Reconciliation & Multi-Day Progression](#automated-reconciliation--multi-day-progression)
6. [Quickstart & Execution Guide](#quickstart--execution-guide)
7. [Data Quality & Automated Testing](#data-quality--automated-testing)
8. [Security & Compliance](#security--compliance)

---

## Executive Summary

- **GCP Project**: `retail-lambda-lakehouse`
- **Region**: `us-central1`
- **Storage & Compute**: Google Cloud Storage (GCS) + Google BigQuery
- **Transformation Engine**: dbt (Data Build Tool) with BigQuery adapter
- **Source Files**: Interleaved pipe-delimited records (`day0_interleaved.txt`, `day1_interleaved.txt`, `day2_interleaved.txt`)
- **Key Features**:
  - **Zero External Dependencies**: Pure Python standard library parser with BigQuery batch loads (no pandas overhead).
  - **Replay-Safe Bronze Ingestion**: Ingests multi-entity interleaved text blocks, appending batch metadata and deterministic SHA-256 hashes (`_record_hash`).
  - **Bi-Temporal SCD Type 2**: Tracks evolving customer attributes (KYC status, segment, address) and account balances over time.
  - **Automated Quarantine Gate**: Filters malformed transactions (overdraft breach, invalid dates, currency mismatches, duplicate IDs) before fact table merge.
  - **Production-Ready KPIs**: 8 specialized analytical models covering AML structuring, portfolio delinquency, dormant accounts, and branch revenue.

---

## End-to-End Architecture

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 RAW SOURCE DATA (GCS)                  │
                  │  gs://retail-lambda-lakehouse-banking-raw/source/      │
                  │  - day0_interleaved.txt (Full Seed)                    │
                  │  - day1_interleaved.txt (Incremental Delta)            │
                  │  - day2_interleaved.txt (Incremental Delta)            │
                  └──────────────────────────┬─────────────────────────────┘
                                             │
                                             ▼
                       [ ingest_bronze_spark.py / ingest runner ]
                       - Block Parser (HDR | Entity | Records)
                       - Deterministic SHA-256 Record Hashing
                       - Metadata Injection (_batch_id, _ingested_at)
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           BRONZE LAYER (BigQuery Raw Storage)                           │
│  Dataset: `banking_bronze`                                         │
│  ├── bronze_customers              ├── bronze_accounts          ├── bronze_transactions  │
│  ├── bronze_cards                  ├── bronze_branches          ├── bronze_employees     │
│  ├── bronze_loans                  ├── bronze_loanpayments      ├── bronze_accounttypes  │
│  └── bronze_transactiontypes                                                            │
└────────────────────────────────────────────┬────────────────────────────────────────────┘
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                      SILVER LAYER (Cleansing, SCD Type 2 & Rules Engine)                │
│  Dataset: `banking_silver`                                         │
│                                                                                         │
│   [ dbt Snapshots (SCD2) ]                 [ Quarantine Quality Gate ]                  │
│   ├── customers_scd2                       └── quarantine_txns (Merge/Incremental)      │
│   └── accounts_scd2                            ├── DUPLICATE_TXN                        │
│                                                ├── CURRENCY_MISMATCH                    │
│   [ Conformed Models & Views ]                 ├── INVALID_TXN_DATE                     │
│   ├── silver_transactions (Partitioned/Clustered) └── OVERDRAFT_VIOLATION              │
│   ├── silver_accounts                      ├── silver_cards                             │
│   ├── silver_branches                      ├── silver_accounttypes                      │
│   ├── silver_loans                         └── silver_loanpayments                      │
└────────────────────────────────────────────┬────────────────────────────────────────────┘
                                             │
                                             ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                       GOLD LAYER (Executive Datamarts & Analytics)                      │
│  Dataset: `banking_gold`                                           │
│  ├── gold_top_customers           (Top depositors & high-value customer balances)       │
│  ├── gold_product_revenue         (Revenue breakdown & fee generation across types)     │
│  ├── gold_dormant_accounts        (Zero activity accounts beyond threshold)             │
│  ├── gold_aml_structuring         (AML smurfing detection for cash deposits $9k-$9.99k)  │
│  ├── gold_branch_performance      (Aggregated branch loan volumes, deposits, txns)      │
│  ├── gold_card_adoption           (Debit/Credit card penetration by customer segment)   │
│  ├── gold_loan_portfolio_health   (Delinquency rate, missed payments & risk exposure)   │
│  └── gold_suspicious_high_value   (High-value outlier transactions >= 50k)              │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Repository Structure

```text
.
├── compare_daily_counts.py          # Automated count comparison runner across Day 0, 1, 2
├── count_comparison.sql             # Pure BigQuery SQL validation query with diff calculation
├── count_comparison_day0_day1_day2.csv # Verified row counts & deltas across all 28 tables
├── ingest_bronze_spark.py           # High-performance hierarchical interleaved text parser
├── reset_pipeline.sh                # Complete environment and BigQuery lakehouse reset
├── reset_tables.py                  # Python BigQuery table cleanup automation
├── run_pipeline.sh                  # Parameterized pipeline orchestrator (DAY_0 | DAY_1 | DAY_2 | ALL)
├── sa_key.json                      # GCP Service Account key (locally ignored via .gitignore)
└── bank_dbt/                        # dbt project root
    ├── dbt_project.yml              # Project configuration and model materialization settings
    ├── profiles.yml                 # BigQuery connection configuration (oauth / SA credentials)
    ├── macros/
    │   └── generate_schema_name.sql # Custom schema name generator for exact dataset routing
    ├── snapshots/
    │   └── scd2_snapshots.sql       # SCD Type 2 definitions for customers and accounts
    └── models/
        ├── schema.yml               # Source definitions & 18 data quality tests (unique, not_null)
        ├── silver/
        │   ├── quarantine_txns.sql      # Multi-rule transaction quarantine model
        │   ├── silver_transactions.sql  # Partitioned and clustered valid transaction fact table
        │   ├── silver_accounts.sql      # Current active state dimension
        │   ├── silver_accounttypes.sql  # Conformed account types dimension
        │   ├── silver_branches.sql      # Conformed branches dimension
        │   ├── silver_cards.sql         # Conformed cards dimension
        │   ├── silver_loans.sql         # Cleaned loans fact table
        │   └── silver_loanpayments.sql  # Cleaned loan payments fact table
        └── gold/
            ├── gold_aml_structuring.sql       # AML cash structuring detection
            ├── gold_branch_performance.sql    # Branch-level volume, inflow, and outflows
            ├── gold_card_adoption.sql         # Customer card adoption analysis
            ├── gold_dormant_accounts.sql      # Dormant account identification
            ├── gold_loan_portfolio_health.sql # Loan risk & delinquency metrics
            ├── gold_product_revenue.sql       # Financial product yield and utilization
            ├── gold_suspicious_high_value.sql # Large transaction anomaly alerts
            └── gold_top_customers.sql         # Top 5 balance and transaction leaders
```

---

## Medallion Lakehouse Layers

### 1. Bronze Layer (Ingestion & Raw Storage)
- **Dataset**: `banking_bronze`
- **Ingestion Script**: `ingest_bronze_spark.py`
- **Mechanics**:
  - Ingests complex interleaved hierarchical text files where entities are demarcated by `HDR|<ENTITY>` blocks.
  - Automatically un-escapes double pipes (`||`) and parses 10 distinct entities.
  - Computes a deterministic `SHA-256` hash of all entity columns (`_record_hash`) to guarantee idempotency and replay-safety.
  - Appends audit columns: `_ingested_at`, `_batch_id`, and `_source_file`.
- **Entities**:
  1. `bronze_branches` (8 records)
  2. `bronze_employees` (30 records)
  3. `bronze_customers` (368 Day 0 $\rightarrow$ 398 Day 2)
  4. `bronze_accounttypes` (5 records)
  5. `bronze_accounts` (480 Day 0 $\rightarrow$ 510 Day 2)
  6. `bronze_cards` (336 records)
  7. `bronze_transactiontypes` (10 records)
  8. `bronze_transactions` (12,985 records)
  9. `bronze_loans` (110 records)
  10. `bronze_loanpayments` (1,138 records)

---

### 2. Silver Layer (Cleansing, SCD2 & Quarantine)
- **Dataset**: `banking_silver`

#### A. Slowly Changing Dimensions (SCD Type 2)
Using dbt snapshots, historical versions are preserved with `dbt_valid_from` and `dbt_valid_to`:
- **`customers_scd2`**: Tracks changes in `CustomerSegment`, `AddressLine1`, `Town`, `PostCode`, `Phone`, `Email`, and `KYCStatus`.
- **`accounts_scd2`**: Tracks status changes (e.g. `Active` $\rightarrow$ `Closed`) and balance updates across `CurrentBalance`, `Status`, `CloseDate`, and `AccountTypeID`.

#### B. Automated Transaction Quarantine Gate (`quarantine_txns.sql`)
Transactions are evaluated against 4 stringent validation rules. Any failure is isolated into `quarantine_txns` with the corresponding failure reason:
1. **`DUPLICATE_TXN`**: Multiple records sharing identical `TransactionID` in the batch.
2. **`CURRENCY_MISMATCH`**: Transaction currency does not match the linked account currency.
3. **`INVALID_TXN_DATE`**: Transaction timestamp occurred prior to account `OpenDate` or after account `CloseDate`.
4. **`OVERDRAFT_VIOLATION`**: Resulting balance drops below the account type's allowed overdraft ceiling (`BalanceAfter < -1 * OverdraftLimit`).

#### C. Cleaned Fact & Dimension Tables
- **`silver_transactions.sql`**: Incremental table using `merge` strategy, excluding all quarantined records. Optimized with date partitioning on `TransactionDate` and clustering on `[AccountID, Currency, Channel]`.
- **`silver_accounts.sql`**: Deduplicated current state of active accounts referencing the latest SCD2 snapshot (`dbt_valid_to IS NULL`).
- **`silver_cards.sql`, `silver_branches.sql`, `silver_loans.sql`, `silver_loanpayments.sql`**: Conformed views and tables with standardized types, null handling, and foreign key verification.

---

### 3. Gold Layer (Executive KPIs & Analytics)
- **Dataset**: `banking_gold`
- **Materialization**: Direct BigQuery Tables (`table`)

| Model | Business Description | Key Metrics / Logic |
| :--- | :--- | :--- |
| **`gold_aml_structuring`** | Anti-Money Laundering detection for cash deposits | Flags cash deposits between £9,000 and £9,999.99 structured across rolling windows. |
| **`gold_branch_performance`** | Regional and branch-level operational health | Total transaction volume, inflows, outflows, assigned customers, and active accounts per branch. |
| **`gold_card_adoption`** | Credit/Debit card penetration analysis | Card ownership percentage across customer segments (Retail, Wealth, Business, Premier). |
| **`gold_dormant_accounts`** | Attrition and account inactivity monitoring | Flags accounts with zero transaction activity relative to latest pipeline dates. |
| **`gold_loan_portfolio_health`** | Credit risk and delinquency monitoring | Computes delinquency rate, late/missed payment counts, and total risk principal per branch. |
| **`gold_product_revenue`** | Product yields and account utilization | Breakdown of active accounts, total volume, and average transaction size per account type. |
| **`gold_suspicious_high_value`** | High-risk outlier transaction surveillance | Surfaces transactions exceeding £50,000 threshold with customer and branch context. |
| **`gold_top_customers`** | Wealthiest customer identification | Ranks top depositors by cumulative active balance, total volume, and transaction frequency. |

---

## Automated Reconciliation & Multi-Day Progression

The platform includes an automated validation suite (`compare_daily_counts.py` and `count_comparison.sql`) that tracks row progression across all 28 tables.

### Verified Multi-Day Row Count Matrix

Below is the verified count summary produced by running Day 0, Day 1, and Day 2 sequentially:

```
==========================================================================================
LAYER    TABLE NAME                   DAY 0    DAY 1    DAY 2    DIFF DAY 1   DIFF DAY 2  
==========================================================================================
Bronze   bronze_accounts              480      495      510      +15          +30         
Bronze   bronze_accounttypes          5        5        5        0            0           
Bronze   bronze_branches              8        8        8        0            0           
Bronze   bronze_cards                 336      336      336      0            0           
Bronze   bronze_customers             368      383      398      +15          +30         
Bronze   bronze_employees             30       30       30       0            0           
Bronze   bronze_loanpayments          1138     1138     1138     0            0           
Bronze   bronze_loans                 110      110      110      0            0           
Bronze   bronze_transactions          12985    12985    12985    0            0           
Bronze   bronze_transactiontypes      10       10       10       0            0           
Silver   accounts_scd2                480      490      499      +10          +19         
Silver   customers_scd2               368      380      392      +12          +24         
Silver   quarantine_txns              3585     3585     3585     0            0           
Silver   silver_accounts              480      482      484      +2           +4          
Silver   silver_accounttypes          5        5        5        0            0           
Silver   silver_branches              8        8        8        0            0           
Silver   silver_cards                 336      336      336      0            0           
Silver   silver_loanpayments          1138     1138     1138     0            0           
Silver   silver_loans                 110      110      110      0            0           
Silver   silver_transactions          9575     9575     9575     0            0           
Gold     gold_aml_structuring         0        0        0        0            0           
Gold     gold_branch_performance      8        8        8        0            0           
Gold     gold_card_adoption           368      370      372      +2           +4          
Gold     gold_dormant_accounts        104      103      103      -1           -1          
Gold     gold_loan_portfolio_health   8        8        8        0            0           
Gold     gold_product_revenue         5        5        5        0            0           
Gold     gold_suspicious_high_value   6        6        6        0            0           
Gold     gold_top_customers           5        5        5        0            0           
==========================================================================================
```

### Key Progression Insights:
1. **Incremental Ingestion**: Day 1 and Day 2 introduce exactly +15 customer updates/inserts and +15 account updates/inserts per batch.
2. **SCD2 Historical Tracking**: `customers_scd2` increased by +12 in Day 1 and +24 in Day 2, versioning changed records while preserving initial history.
3. **Quarantine Gate Isolation**: 3,585 malformed transactions were consistently quarantined across all runs, allowing 9,575 pure transactions to pass into `silver_transactions`.
4. **Dynamic KPI Evolution**:
   - `gold_card_adoption` dynamically expanded (+2, +4) as new customer profiles were incorporated.
   - `gold_dormant_accounts` contracted from 104 to 103 (-1) while excluding closed accounts from false dormancy alerts.

---

## Quickstart & Execution Guide

### 1. Prerequisites
- **Python 3.10+**
- **Google Cloud SDK (`gcloud`)** authenticated with active project access
- Service account key placed at `sa_key.json` (or active gcloud application-default credentials)

```bash
# Clone the repository
git clone https://github.com/Chresko08/banking-medallion-lakehouse.git
cd banking-medallion-lakehouse

# Set up virtual environment
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install google-cloud-bigquery google-cloud-storage dbt-bigquery
```

---

### 2. Full Multi-Day Pipeline Execution & Reconciliation (Single Command)

To run the entire pipeline end-to-end (Reset $\rightarrow$ Day 0 $\rightarrow$ Day 1 $\rightarrow$ Day 2 $\rightarrow$ CSV Reconciliation):

```bash
./compare_daily_counts.py --reset-first
```
This executes all 3 days sequentially, validates counts, and outputs `count_comparison_day0_day1_day2.csv`.

---

### 3. Step-by-Step Batch Execution

You can also run individual days manually:

```bash
# Step 0: Clean environment and reset BigQuery lakehouse
./reset_pipeline.sh

# Step 1: Run Day 0 (Full Historical Seed)
./run_pipeline.sh DAY_0

# Step 2: Run Day 1 (Incremental Delta Batch 1)
./run_pipeline.sh DAY_1

# Step 3: Run Day 2 (Incremental Delta Batch 2)
./run_pipeline.sh DAY_2
```

---

### 4. Running Validation Queries

To extract live counts from BigQuery and generate the delta comparison report without re-running the ingestion pipeline:

```bash
./compare_daily_counts.py --skip-pipeline
```

Or run the pure SQL query directly in Google BigQuery console using [count_comparison.sql](count_comparison.sql).

---

## Data Quality & Automated Testing

The pipeline enforces data integrity using **dbt tests** configured in `bank_dbt/models/schema.yml`:

```bash
cd bank_dbt
dbt test --profiles-dir .
```

### Verified Test Suite (19 Tests):
- **Unique Constraints**: Primary keys on `silver_transactions`, `silver_accounts`, `silver_branches`, `silver_loanpayments`, `gold_top_customers`.
- **Not-Null Checks**: Mandatory non-null assertions across critical identifiers (`TransactionID`, `CustomerID`, `AccountID`, `BranchID`, `PaymentID`).
- **Referential Integrity**: Relationship assertions verifying valid foreign keys between transactions, accounts, and branches.
- **Rule Codes**: Integrity checks on `quarantine_txns` ensuring all isolated records have valid categorization codes.

---

## Security & Compliance

1. **Credential Isolation**: All sensitive service account keys (`*.json`, `*.pem`, `*.key`) are strictly governed and excluded via `.gitignore`.
2. **Replay-Safe Architecture**: Deterministic SHA-256 hash tracking prevents duplicated records upon pipeline retries.
3. **Full Auditability**: Every layer contains end-to-end lineage fields (`_batch_id`, `_ingested_at`, `_record_hash`, `_source_file`) mapping any analytics metric directly back to the raw source byte stream.
4. **Compliance Ready**: Automated transaction monitoring with explicit audit trails for AML structuring and large value transactions.

---

### Project Repository
- **Project**: Enterprise Banking Medallion Lakehouse Platform
- **Repository**: [https://github.com/Chresko08/banking-medallion-lakehouse](https://github.com/Chresko08/banking-medallion-lakehouse)
- **Live Showcase**: [https://chresko08.github.io/banking-medallion-lakehouse/](https://chresko08.github.io/banking-medallion-lakehouse/)
