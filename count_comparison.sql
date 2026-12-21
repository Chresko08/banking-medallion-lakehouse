-- =============================================================================
-- Count Comparison Queries for Day 0, Day 1, and Day 2
-- =============================================================================
-- Query 1: Live Row Count Snapshot across all 28 tables (run after each day)
-- Save each run's result as a BigQuery table (e.g., day0_counts, day1_counts, day2_counts)
-- or run `./compare_daily_counts.py --reset-first` for automated CSV export.

SELECT * FROM (
    -- BRONZE LAYER
    SELECT 'Bronze' AS layer, 1 AS layer_order, 'bronze_accounts' AS table_name, COUNT(*) AS record_count FROM `retail-lambda-lakehouse.banking_bronze.bronze_accounts`
    UNION ALL SELECT 'Bronze', 1, 'bronze_accounttypes', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_accounttypes`
    UNION ALL SELECT 'Bronze', 1, 'bronze_branches', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_branches`
    UNION ALL SELECT 'Bronze', 1, 'bronze_cards', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_cards`
    UNION ALL SELECT 'Bronze', 1, 'bronze_customers', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_customers`
    UNION ALL SELECT 'Bronze', 1, 'bronze_employees', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_employees`
    UNION ALL SELECT 'Bronze', 1, 'bronze_loanpayments', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_loanpayments`
    UNION ALL SELECT 'Bronze', 1, 'bronze_loans', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_loans`
    UNION ALL SELECT 'Bronze', 1, 'bronze_transactions', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_transactions`
    UNION ALL SELECT 'Bronze', 1, 'bronze_transactiontypes', COUNT(*) FROM `retail-lambda-lakehouse.banking_bronze.bronze_transactiontypes`

    -- SILVER LAYER
    UNION ALL SELECT 'Silver', 2, 'accounts_scd2', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.accounts_scd2`
    UNION ALL SELECT 'Silver', 2, 'customers_scd2', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.customers_scd2`
    UNION ALL SELECT 'Silver', 2, 'quarantine_txns', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.quarantine_txns`
    UNION ALL SELECT 'Silver', 2, 'silver_accounts', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_accounts`
    UNION ALL SELECT 'Silver', 2, 'silver_accounttypes', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_accounttypes`
    UNION ALL SELECT 'Silver', 2, 'silver_branches', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_branches`
    UNION ALL SELECT 'Silver', 2, 'silver_cards', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_cards`
    UNION ALL SELECT 'Silver', 2, 'silver_loanpayments', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_loanpayments`
    UNION ALL SELECT 'Silver', 2, 'silver_loans', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_loans`
    UNION ALL SELECT 'Silver', 2, 'silver_transactions', COUNT(*) FROM `retail-lambda-lakehouse.banking_silver.silver_transactions`

    -- GOLD LAYER
    UNION ALL SELECT 'Gold', 3, 'gold_aml_structuring', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_aml_structuring`
    UNION ALL SELECT 'Gold', 3, 'gold_branch_performance', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_branch_performance`
    UNION ALL SELECT 'Gold', 3, 'gold_card_adoption', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_card_adoption`
    UNION ALL SELECT 'Gold', 3, 'gold_dormant_accounts', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_dormant_accounts`
    UNION ALL SELECT 'Gold', 3, 'gold_loan_portfolio_health', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_loan_portfolio_health`
    UNION ALL SELECT 'Gold', 3, 'gold_product_revenue', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_product_revenue`
    UNION ALL SELECT 'Gold', 3, 'gold_suspicious_high_value', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_suspicious_high_value`
    UNION ALL SELECT 'Gold', 3, 'gold_top_customers', COUNT(*) FROM `retail-lambda-lakehouse.banking_gold.gold_top_customers`
)
ORDER BY layer_order, table_name;

/*
-- =============================================================================
-- Query 2: Multi-Day Consolidated Join Template (with diff_day1 & diff_day2)
-- Replace the table references below with your saved Day 0, Day 1, and Day 2
-- snapshot tables from Query 1.
-- =============================================================================
SELECT
    day0.layer,
    day0.table_name,
    day0.record_count AS day0_count,
    day1.record_count AS day1_count,
    day2.record_count AS day2_count,
    (day1.record_count - day0.record_count) AS diff_day1,
    (day2.record_count - day0.record_count) AS diff_day2
FROM `retail-lambda-lakehouse.banking_gold.day0_counts` day0
JOIN `retail-lambda-lakehouse.banking_gold.day1_counts` day1
  ON day0.layer = day1.layer AND day0.table_name = day1.table_name
JOIN `retail-lambda-lakehouse.banking_gold.day2_counts` day2
  ON day0.layer = day2.layer AND day0.table_name = day2.table_name
ORDER BY day0.layer_order, day0.table_name;
*/
