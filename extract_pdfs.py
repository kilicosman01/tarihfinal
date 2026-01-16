import os
import re
import json
import PyPDF2

directory = "."
files = [f for f in os.listdir(directory) if f.endswith('.pdf')]

def get_week_number(filename):
    # Try "X. HAFTA" pattern first
    match = re.search(r'(\d+)\.\s*HAFTA', filename, re.IGNORECASE)
    if match:
        return int(match.group(1))
    
    # Try space then number then .pdf (e.g. "ATA101 9.pdf")
    match = re.search(r'\s(\d+)\.pdf$', filename)
    if match:
        return int(match.group(1))
        
    return 999 # Unknown

data = []

for filename in files:
    week_num = get_week_number(filename)
    if week_num == 999:
        print(f"Skipping or manual check needed for: {filename}")
        continue
        
    print(f"Processing {filename} as Week {week_num}...")
    
    text = ""
    try:
        with open(filename, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                t = page.extract_text()
                if t:
                    text += t + "\n"
    except Exception as e:
        print(f"Error reading {filename}: {e}")
        
    data.append({
        "week": week_num,
        "filename": filename,
        "content": text
    })

# Sort by week
data.sort(key=lambda x: x['week'])

with open('extracted_content.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Extraction complete.")
