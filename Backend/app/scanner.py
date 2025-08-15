from app.email_utils import send_email_with_attachments
import asyncio
import subprocess
import os
import re
from pymongo import MongoClient
from datetime import datetime, timezone

output_dir = "reports"
os.makedirs(output_dir, exist_ok= True)

client = MongoClient("mongodb://localhost:27017/")
db = client["cybersight_db"]
collection = db["scan_results"]

def run_subfinder(asset):
    print(f"Running Subfinder for {asset}")
    subfinder_file = os.path.join(output_dir, f"{asset}_subfinder.txt")
    
    try:
        subprocess.run(["/home/vedant/go/bin/subfinder", "-d", asset, "-o", subfinder_file], check=True)
        print(f"Subdomain is extracted for the domain: {asset}")
        
    except subprocess.CalledProcessError as e:
        print(f"Failed to extract the subdomain for the domain: {asset}")
        
    return subfinder_file

def run_amass(asset):
    print(f"Running Amass for {asset}")
    amass_file = os.path.join(output_dir, f"{asset}_amass.txt")
    
    try:
        subprocess.run(["amass", "enum", "-passive", "-d", asset, "-o", amass_file], check=True)
        print(f"Amass process is completed for the {asset}")
        
    except subprocess.CalledProcessError as e:
        print(f"Error in running amass: {e}")
        
    return amass_file
        
        
def run_nmap(asset):
    print(f"Running nmap for {asset}")
    nmap_file =os.path.join(output_dir, f"{asset}_nmap.txt")
    
    try:
        subprocess.run(["nmap", asset, "-oN", nmap_file], check= True)
        print(f"Nmap process is completed for the {asset}")
        
    except subprocess.CalledProcessError as e:
        print(f"Error in running nmap: {e}")
        
    return nmap_file


def run_dnsx(input_file, asset):
    print(f"Running dnsx for {asset}")
    dnsx_output = os.path.join(output_dir, f"{asset}_dnsx.txt")
    
    try:
        subprocess.run(["/home/vedant/go/bin/dnsx", "-l", input_file, "-silent", "-o", dnsx_output], check=True)
        print(f"DNSX completed for {asset}")
        
    except subprocess.CalledProcessError as e:
        print(f"dnsx failed: {e}")
        
    return dnsx_output
        

def run_httpx(input_file, asset):
    print(f"Running httpx for {asset}")
    httpx_output = os.path.join(output_dir, f"{asset}_httpx.txt")
    
    try:
        subprocess.run(["/home/vedant/go/bin/httpx", "-l", input_file, "-silent", "-o", httpx_output])
        print(f"HTTPX completed for {asset}")
        
    except subprocess.CalledProcessError as e:
        print(f"httpx failed: {e}")
        
    return httpx_output
         
def extract_subdomains(file_path):
    with open(file_path, "r") as f:
        data = f.read()
    subdomains = re.findall(r'\b(?:[\w-]+\.)+[\w-]+\b', data)
    return sorted(set(subdomains))

# Enrichment Function
def enrich_asset(asset):
    print(f"Enriching asset: {asset}")

    subfinder_file = run_subfinder(asset)
    amass_file = run_amass(asset)
    nmap_file = run_nmap(asset)

    all_subdomains = set(extract_subdomains(subfinder_file) + extract_subdomains(amass_file))

    combined_file = os.path.join(output_dir, f"{asset}_all_subdomains.txt")
    with open(combined_file, "w") as f:
        f.write("\n".join(all_subdomains))
    print(f"Subdomains combined: {combined_file}")

    
    dnsx_file = run_dnsx(combined_file, asset)

    
    httpx_file = run_httpx(dnsx_file, asset)

    
    result = {
        "domain": asset,
        "scan_time": datetime.utcnow(),
        "total_subdomains": len(all_subdomains),
        "subdomains": list(all_subdomains),
        "files": {
            "subfinder": subfinder_file,
            "amass": amass_file,
            "combined": combined_file,
            "nmap": nmap_file,
            "dnsx": dnsx_file,
            "httpx": httpx_file
        }
    }

    collection.insert_one(result)
    print(f"Results saved to MongoDB for {asset}")
    
    email_to = os.getenv("EMAIL_TO")
    subject = f"Scan Completed for {asset}"
    body = f"The scan for domain '{asset}' has been completed.\nTotal subdomains: {len(all_subdomains)}"

    file_paths = [
        subfinder_file, amass_file, combined_file,
        nmap_file, dnsx_file, httpx_file
    ]

    asyncio.run(send_email_with_attachments(email_to, subject, body, file_paths))
    print(f"Email sent to {email_to} with scan results.")
    