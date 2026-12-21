#!/bin/bash
set -e

# GCP Lakehouse parameters
PROJECT_ID="retail-lambda-lakehouse"
BUCKET="retail-lambda-lakehouse-banking-raw"
BASE_PATH="source"

# Prepend virtual environment if present
if [ -d "venv" ]; then
    export PATH="$(pwd)/venv/bin:$PATH"
fi

TARGET_ARG="${1:-}"

if [ -z "$TARGET_ARG" ]; then
    echo "Usage: ./run_pipeline.sh [DAY_0 | DAY_1 | DAY_2 | ALL]"
    exit 1
fi

TARGET_UPPER=$(echo "$TARGET_ARG" | tr '[:lower:]' '[:upper:]')

run_batch() {
    local BATCH_NAME="$1"
    local FILE_NAME="$2"
    local INPUT_URI="gs://${BUCKET}/${BASE_PATH}/${FILE_NAME}"

    echo "============================================================"
    echo "Processing Batch: ${BATCH_NAME}"
    echo "Source URI: ${INPUT_URI}"
    echo "============================================================"

    python3 ingest_bronze_spark.py "$INPUT_URI" "$BATCH_NAME"

    echo "Running dbt transformations..."
    cd bank_dbt
    dbt snapshot --profiles-dir .
    dbt run --profiles-dir .
    dbt test --profiles-dir .
    cd ..

    echo "Batch ${BATCH_NAME} completed."
    echo ""
}

case "$TARGET_UPPER" in
    DAY_0|0)
        run_batch "DAY_0" "day0_interleaved.txt"
        ;;
    DAY_1|1)
        run_batch "DAY_1" "day1_interleaved.txt"
        ;;
    DAY_2|2)
        run_batch "DAY_2" "day2_interleaved.txt"
        ;;
    ALL)
        run_batch "DAY_0" "day0_interleaved.txt"
        run_batch "DAY_1" "day1_interleaved.txt"
        run_batch "DAY_2" "day2_interleaved.txt"
        ;;
    *)
        echo "Error: Unknown argument '$TARGET_ARG'."
        echo "Usage: ./run_pipeline.sh [DAY_0 | DAY_1 | DAY_2 | ALL]"
        exit 1
        ;;
esac

echo "Pipeline execution finished."
