#!/usr/bin/env python3
import os
import sys
import logging
from google.cloud import bigquery

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

PROJECT_ID = "retail-lambda-lakehouse"
DATASETS = [
    "banking_bronze",
    "banking_silver",
    "banking_gold"
]

def main():
    client = bigquery.Client(project=PROJECT_ID)
    logging.info(f"Starting purge on project: {PROJECT_ID}")

    total_deleted = 0
    for ds_name in DATASETS:
        dataset_ref = bigquery.DatasetReference(PROJECT_ID, ds_name)
        try:
            tables = list(client.list_tables(dataset_ref))
            logging.info(f"Deleting {len(tables)} objects from {ds_name}...")
            for table in tables:
                client.delete_table(table.reference, not_found_ok=True)
                total_deleted += 1
        except Exception as e:
            logging.warning(f"Error accessing dataset {ds_name}: {e}")

    logging.info(f"Cleanup complete. Total tables/views deleted: {total_deleted}")

if __name__ == "__main__":
    main()
