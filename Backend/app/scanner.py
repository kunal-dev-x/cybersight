from app.email_utils import send_email_with_attachments
import asyncio
import subprocess
import os
import re
from pymongo import MongoClient
from datetime import datetime, timezone
import io
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication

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
    
async def manual_subfinder(asset):
    print(f"Running Subfinder for the manual api trigger for {asset}")
    
    try:
        # Capture subfinder output directly (no file)
        result = subprocess.run(
            ["/home/vedant/go/bin/subfinder", "-d", asset],
            capture_output=True, text=True, check=True
        )
        subdomains_output = result.stdout.strip()
        print(f"Subdomain is extracted for the domain: {asset}")
        
    except subprocess.CalledProcessError:
        print(f"Failed to extract the subdomain for the domain: {asset}")
        return None

    # ---------- EMAIL INTEGRATION ----------
    email_to = os.getenv("EMAIL_TO")
    subject = f"Manual Subfinder Scan Completed for {asset}"
    body = (
        f"The subfinder scan for domain '{asset}' has been completed.\n"
        f"Total subdomains: {len(subdomains_output.splitlines())}\n\n"
        f"Results are attached as a .txt file."
    )

    # Create email
    message = MIMEMultipart()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = email_to
    message["Subject"] = subject

    # Attach body
    message.attach(MIMEText(body, "plain"))

    # Create in-memory file (BytesIO instead of disk path)
    mem_file = io.BytesIO(subdomains_output.encode("utf-8"))
    attachment = MIMEApplication(mem_file.read(), _subtype="txt")
    attachment.add_header(
        "Content-Disposition",
        "attachment",
        filename=f"{asset}_subfinder.txt"
    )
    message.attach(attachment)

    # Send mail
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        server.sendmail(os.getenv("EMAIL_USER"), email_to, message.as_string())

    print(f"Email sent to {email_to} with subfinder results attached as txt file.")

    return subdomains_output



async def manual_amass(asset):
    print(f"Running Amass for the manual api triggter for {asset}")
    
    try:
        result_amass = subprocess.run(["amass", "enum", "-passive", "-d", asset], capture_output=True, text=True, check=True)
        
        amass_output = result_amass.stdout.strip()
        print(f"Subdomains extracted for the the domain: {asset}")
        
    except subprocess.CalledProcessError:
        print(f"Failed to extract the amass for the domain: {asset}")
        return {"message": "Failed to run manual trigger for the amass"}
    
    email_to = os.getenv("EMAIL_TO")
    subject = f"Manual Amasss Scan Completed for {asset}"
    body = (
        f"The amass scan for domain '{asset}' has been completed.\n"
        f"Total subdomains: {len(amass_output.splitlines())}\n\n"
        f"Results are attached as a .txt file."
    )
    
    message = MIMEMultipart()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = email_to
    message["Subject"] = subject
    
    message.attach(MIMEText(body, "plain"))
    
    mem_file = io.BytesIO(amass_output.encode("utf-8"))
    attachment = MIMEApplication(mem_file.read(), _subtype="txt")
    attachment.add_header(
        "Content-Disposition",
        "attachment",
        filename=f"{asset}_amass.txt"
    )
    message.attach(attachment)
    
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        server.sendmail(os.getenv("EMAIL_USER"), email_to, message.as_string())
        
    print(f"Email sent to {email_to} with amass results attached as txt file.")
    
    return amass_output




async def manual_nmap_basic(asset):
    print(f"Running Nmap basic plan for the manual api trigger for {asset}")
    
    try:
        # nmap -F example.com
        result = subprocess.run(["nmap", "-F", asset], capture_output=True, text=True, check=True)
        
        nmap_output = result.stdout.strip()
        print(f"Performing Basic Scan (Quick health check of open ports)... for the domain: {asset}")
        
    except subprocess.CalledProcessError:
        print(f"Failed to performing Basic scanning for the domain: {asset}")
        return {"message": "Error in running nmap"}
    
    email_to = os.getenv("EMAIL_TO")
    subject = f"Manual Scan for nmap is completed for the the domain {asset}"
    body = (
        f"The Nmap scan for domain '{asset}' has been completed. \n"
        f"Results are attached as a .txt file."
    )
    
    message = MIMEMultipart()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = email_to
    message["Subject"] = subject
    
    message.attach(MIMEText(body, "plain"))
    
    mem_file = io.BytesIO(nmap_output.encode("utf-8"))
    attachment = MIMEApplication(mem_file.read(), _subtype = "txt")
    attachment.add_header(
        "Content-Disposition",
        "attachment",
        filename = f"{asset}_nmap.txt"
    )
    message.attach(attachment)
    
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        server.sendmail(os.getenv("EMAIL_USER"), email_to, message.as_string())
        
    print(f"Email sent to {email_to} with nmap results attached as txt file.")
    
    return nmap_output




async def manual_nmap_pro(asset):
    print(f"Running Nmap Pro scan for the manual api trigger for {asset}")

    try:
        # nmap -p- -T4 -A -v example.com
        result = subprocess.run(["nmap", "-p-", "-A", asset], capture_output=True, text=True, check=True)

        nmap_output_pro = result.stdout.strip()
        print(f"Performing Pro Scan (Detailed scan with OS detection, version detection, script scanning, and traceroute)... for the domain: {asset}")
    
    except subprocess.CalledProcessError:
        print(f"Failed to performing Pro scanning for the domain: {asset}")
        return {"message": "Error in running nmap pro"}
    
    email_to = os.getenv("EMAIL_TO")
    subject = f"Manual Scan for nmap Pro is completed for the the domain {asset}"
    body = (
        f"The Nmap Pro scan for domain '{asset}' has been completed. \n"
        f"Results are attached as a .txt file."
    )

    message = MIMEMultipart()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = email_to
    message["Subject"] = subject

    message.attach(MIMEText(body, "plain"))

    mem_file = io.BytesIO(nmap_output_pro.encode("utf-8"))
    attachment = MIMEApplication(mem_file.read(), _subtype="txt")
    attachment.add_header(
        "Content-Disposition",
        "attachment",
        filename=f"{asset}_nmap_pro.txt"
    )
    message.attach(attachment)

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        server.sendmail(os.getenv("EMAIL_USER"), email_to, message.as_string())

    print(f"Email sent to {email_to} with nmap Pro results attached as txt file.")

    return nmap_output_pro

async def manual_nmap_enterprise(asset):
    print(f"Running Nmap enterprise scan for the manual api trigger for the {asset}")
    
    try:
        # Stealth TCP + UDP + vulnerability detection + XML report (easy to parse in Python).
        # nmap -sS -sU --script vuln example.com -oX report.xml
        result = subprocess.run(["nmap", "-sS", "-sU", "--script", "vuln", asset], capture_output=True, text=True, check=True)
        
        nmap_output_enterprise = result.stdout.strip()
        print(f"Stealth TCP + UDP + vulnerability detection...for the domain: {asset}")
        
    except subprocess.CalledProcessError:
        print(f"Failed to performing Enterprise scanning for the domain: {asset}")
        return {"message": "Error in running nmap enterprise"}
    
    email_to = os.getenv("EMAIL_TO")
    subject = f"Manual Scan for nmap enterprise is completed for the domain {asset}"
    body = (
        f"The Nmap Enterprise scan for domain '{asset}' has been completed. \n"
        f"Results are attached as a .txt file."
    )
    
    message = MIMEMultipart()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = email_to
    message["Subject"] = subject
    
    message.attach(MIMEText(body, "plain"))
    
    mem_file = io.BytesIO(nmap_output_enterprise.encode("utf-8"))
    attachment = MIMEApplication(mem_file.read(), _subtype="txt")
    attachment.add_header(
        "content-Disposition",
        "attachment",
        filename=f"{asset}_nmap_enterprise.txt"
    )
    message.attach(attachment)
    
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        server.sendmail(os.getenv("EMAIL_USER"), email_to, message.as_string())
        
    print(f"Email sent to {email_to} with nmap enterprise results attached as txt file.")
    
    return nmap_output_enterprise