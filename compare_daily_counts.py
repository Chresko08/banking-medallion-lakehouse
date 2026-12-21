#!/usr/bin/env python3
import os
import sys

# Auto-switch to virtualenv if available
if sys.prefix == sys.base_prefix and os.path.exists(os.path.join(os.path.dirname(__file__), "venv/bin/python")):
    venv_py = os.path.join(os.path.dirname(__file__), "venv/bin/python")
    os.execv(venv_py, [venv_py] + sys.argv)

import csv
import subprocess
import argparse
import logging
from google.cloud import bigquery

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

PROJECT_ID = "retail-lambda-lakehouse"
OUTPUT_CSV = "count_comparison_day0_day1_day2.csv"

COUNT_QUERY = """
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
"""

def execute_count_query(client):
    results = client.query(COUNT_QUERY).result()
    counts = {}
    for row in results:
        key = (row["layer"], row["table_name"], row["layer_order"])
        counts[key] = row["record_count"]
    return counts

def run_pipeline_step(day_arg):
    logging.info(f"Running pipeline execution for: {day_arg}...")
    cmd = ["./run_pipeline.sh", day_arg]
    result = subprocess.run(cmd, check=True)
    if result.returncode != 0:
        raise RuntimeError(f"Step {day_arg} failed with exit code {result.returncode}")

def main():
    parser = argparse.ArgumentParser(description="Extract and consolidate table counts across Day 0, Day 1, and Day 2.")
    parser.add_argument("--skip-pipeline", action="store_true", help="Skip running pipeline steps (only run count query on current state).")
    parser.add_argument("--reset-first", action="store_true", help="Run reset_pipeline.sh before Day 0.")
    parser.add_argument("--output", default=OUTPUT_CSV, help="Output CSV filename.")
    args = parser.parse_args()

    client = bigquery.Client(project=PROJECT_ID)

    if args.reset_first:
        logging.info("Resetting workspace and BigQuery datasets before Day 0...")
        subprocess.run(["./reset_pipeline.sh"], check=True)

    if not args.skip_pipeline:
        # Step 1: Run Day 0 & Extract Counts
        run_pipeline_step("DAY_0")
        logging.info("Querying Day 0 table counts...")
        day0_counts = execute_count_query(client)

        # Step 2: Run Day 1 & Extract Counts
        run_pipeline_step("DAY_1")
        logging.info("Querying Day 1 table counts...")
        day1_counts = execute_count_query(client)

        # Step 3: Run Day 2 & Extract Counts
        run_pipeline_step("DAY_2")
        logging.info("Querying Day 2 table counts...")
        day2_counts = execute_count_query(client)
    else:
        logging.info("Skipping pipeline execution. Extracting current counts...")
        current_counts = execute_count_query(client)
        day0_counts = current_counts
        day1_counts = current_counts
        day2_counts = current_counts

    # Consolidate counts and compute diffs
    all_keys = sorted(day0_counts.keys(), key=lambda x: (x[2], x[1]))
    consolidated_rows = []

    for (layer, table_name, layer_order) in all_keys:
        c0 = day0_counts.get((layer, table_name, layer_order), 0)
        c1 = day1_counts.get((layer, table_name, layer_order), 0)
        c2 = day2_counts.get((layer, table_name, layer_order), 0)
        diff_day1 = c1 - c0
        diff_day2 = c2 - c0

        consolidated_rows.append({
            "layer": layer,
            "table_name": table_name,
            "day0_count": c0,
            "day1_count": c1,
            "day2_count": c2,
            "diff_day1": diff_day1,
            "diff_day2": diff_day2
        })

    # Write to CSV
    with open(args.output, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=[
            "layer", "table_name", "day0_count", "day1_count", "day2_count", "diff_day1", "diff_day2"
        ])
        writer.writeheader()
        writer.writerows(consolidated_rows)

    logging.info(f"Consolidated count comparison exported successfully to: {args.output}")

    # Print summary table
    print("\n" + "=" * 90)
    print(f"{'LAYER':<8} {'TABLE NAME':<28} {'DAY 0':<8} {'DAY 1':<8} {'DAY 2':<8} {'DIFF DAY 1':<12} {'DIFF DAY 2':<12}")
    print("=" * 90)
    for r in consolidated_rows:
        d1_str = f"+{r['diff_day1']}" if r['diff_day1'] > 0 else str(r['diff_day1'])
        d2_str = f"+{r['diff_day2']}" if r['diff_day2'] > 0 else str(r['diff_day2'])
        print(f"{r['layer']:<8} {r['table_name']:<28} {r['day0_count']:<8} {r['day1_count']:<8} {r['day2_count']:<8} {d1_str:<12} {d2_str:<12}")
    print("=" * 90 + "\n")

if __name__ == "__main__":
    main()
