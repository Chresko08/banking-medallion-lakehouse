#!/usr/bin/env python3
import sys
import os

# Auto-switch to virtualenv if available
if sys.prefix == sys.base_prefix and os.path.exists(os.path.join(os.path.dirname(__file__), "venv/bin/python")):
    venv_py = os.path.join(os.path.dirname(__file__), "venv/bin/python")
    os.execv(venv_py, [venv_py] + sys.argv)

import hashlib
from datetime import datetime, timezone
import logging
from google.api_core.exceptions import NotFound
from google.cloud import bigquery, storage

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

# Project parameters
PROJECT_ID = "retail-lambda-lakehouse"
BRONZE_DATASET = "banking_bronze"
BUCKET = "retail-lambda-lakehouse-banking-raw"

source_path = sys.argv[1] if len(sys.argv) > 1 else f"gs://{BUCKET}/source/day0_interleaved.txt"
batch_id = sys.argv[2] if len(sys.argv) > 2 else "DAY_0"

ENTITIES = {
    "BRANCHES": {
        "target": "bronze_branches",
        "cols": ["BranchID", "BranchName", "Town", "County", "Region", "SortCodePrefix", "OpenDate"]
    },
    "EMPLOYEES": {
        "target": "bronze_employees",
        "cols": ["EmployeeID", "BranchID", "FirstName", "LastName", "JobTitle", "HireDate", "ManagerID"]
    },
    "CUSTOMERS": {
        "target": "bronze_customers",
        "cols": ["CustomerID", "FirstName", "LastName", "DateOfBirth", "NationalInsuranceNumber", "Email", "Phone", "AddressLine1", "Town", "County", "PostCode", "CustomerSegment", "KYCStatus", "CreatedDate"]
    },
    "ACCOUNTTYPES": {
        "target": "bronze_accounttypes",
        "cols": ["AccountTypeID", "TypeName", "InterestRate", "MinBalance", "OverdraftLimit"]
    },
    "ACCOUNTS": {
        "target": "bronze_accounts",
        "cols": ["AccountID", "CustomerID", "BranchID", "AccountTypeID", "SortCode", "AccountNumber", "OpenDate", "CloseDate", "Status", "CurrentBalance", "Currency"]
    },
    "CARDS": {
        "target": "bronze_cards",
        "cols": ["CardID", "AccountID", "CardNumberMasked", "CardType", "IssueDate", "ExpiryDate", "Status"]
    },
    "TRANSACTIONTYPES": {
        "target": "bronze_transactiontypes",
        "cols": ["TransactionTypeID", "TypeName", "Category"]
    },
    "TRANSACTIONS": {
        "target": "bronze_transactions",
        "cols": ["TransactionID", "AccountID", "TransactionTypeID", "TransactionDateTime", "Amount", "Currency", "Channel", "MerchantCategory", "Description", "BalanceAfter", "EmployeeID"]
    },
    "LOANS": {
        "target": "bronze_loans",
        "cols": ["LoanID", "CustomerID", "BranchID", "LoanType", "PrincipalAmount", "InterestRate", "TermMonths", "StartDate", "Status"]
    },
    "LOANPAYMENTS": {
        "target": "bronze_loanpayments",
        "cols": ["PaymentID", "LoanID", "DueDate", "PaymentDate", "AmountDue", "AmountPaid", "PaymentStatus"]
    }
}

def compute_hash(row_dict, cols):
    raw = "|".join(str(row_dict.get(c, "")) for c in cols)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def read_source_lines(uri):
    if uri.startswith("gs://"):
        parts = uri.replace("gs://", "").split("/", 1)
        bucket_name, blob_name = parts[0], parts[1]
        storage_client = storage.Client(project=PROJECT_ID)
        blob = storage_client.bucket(bucket_name).blob(blob_name)
        return blob.download_as_text().splitlines()
    else:
        with open(uri, "r", encoding="utf-8") as f:
            return f.readlines()

def parse_blocks(lines):
    cur_entity = None
    expected_cols = []
    buffer = ""
    records = {k: [] for k in ENTITIES}

    for raw in lines:
        line = raw.strip("\r\n")
        if not line:
            continue
        if line.startswith("HDR|"):
            cur_entity = line.split("|")[1].strip().upper()
            expected_cols = []
            buffer = ""
            continue
        if line.startswith("FTR|"):
            cur_entity = None
            expected_cols = []
            buffer = ""
            continue
        if cur_entity in ENTITIES:
            if not expected_cols:
                expected_cols = [c.strip() for c in line.split("|")]
                continue
            buffer = (buffer + " " + line) if buffer else line
            vals = buffer.split("|")
            if len(vals) == len(expected_cols):
                row = {}
                for idx, col in enumerate(expected_cols):
                    row[col] = vals[idx]
                records[cur_entity].append(row)
                buffer = ""
            elif len(vals) > len(expected_cols):
                logging.warning(f"Skipping malformed {cur_entity} record with {len(vals)} columns (expected {len(expected_cols)})")
                buffer = ""

    return records

def main():
    logging.info(f"Ingesting {batch_id} from {source_path}")
    lines = read_source_lines(source_path)
    records = parse_blocks(lines)

    bq = bigquery.Client(project=PROJECT_ID)
    ingested_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    for entity_name, rows in records.items():
        if not rows:
            continue

        target_table = ENTITIES[entity_name]["target"]
        target_table_id = f"{PROJECT_ID}.{BRONZE_DATASET}.{target_table}"
        cols = ENTITIES[entity_name]["cols"]

        enriched = []
        for r in rows:
            item = dict(r)
            item["_batch_id"] = batch_id
            item["_source_file"] = source_path
            item["_ingested_at"] = ingested_at
            item["_record_hash"] = compute_hash(r, cols)
            enriched.append(item)

        del_query = f"DELETE FROM `{target_table_id}` WHERE _batch_id = '{batch_id}'"
        try:
            bq.query(del_query).result()
        except NotFound:
            pass

        schema = [bigquery.SchemaField(c, "STRING") for c in cols]
        schema.append(bigquery.SchemaField("_batch_id", "STRING"))
        schema.append(bigquery.SchemaField("_source_file", "STRING"))
        schema.append(bigquery.SchemaField("_ingested_at", "TIMESTAMP"))
        schema.append(bigquery.SchemaField("_record_hash", "STRING"))

        job_config = bigquery.LoadJobConfig(
            write_disposition=bigquery.WriteDisposition.WRITE_APPEND,
            schema=schema
        )
        job = bq.load_table_from_json(enriched, target_table_id, job_config=job_config)
        job.result()

    logging.info(f"Bronze ingestion for {batch_id} completed successfully.")

if __name__ == "__main__":
    main()
