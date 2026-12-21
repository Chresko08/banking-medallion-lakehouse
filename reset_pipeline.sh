#!/bin/bash
set -e

echo "============================================================"
echo "Resetting BigQuery Lakehouse & Local Build Artifacts"
echo "============================================================"

# 1. Purge BigQuery tables across Bronze, Silver, Gold
if [ -d "venv" ]; then
    venv/bin/python reset_tables.py
else
    python3 reset_tables.py
fi

# 2. Clean dbt target, logs, and compiled manifests
echo "Cleaning dbt target and logs..."
cd bank_dbt
if [ -d "../venv" ]; then
    ../venv/bin/dbt clean >/dev/null 2>&1 || true
else
    dbt clean >/dev/null 2>&1 || true
fi
rm -rf target logs
cd ..

echo "============================================================"
echo "All tables and artifacts have been cleaned."
echo "You can now start fresh with: ./run_pipeline.sh DAY_0"
echo "============================================================"
