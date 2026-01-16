import json
import os

files = ['week1_5.json', 'week6_10.json', 'week11_14.json']
all_data = []

for f_name in files:
    if os.path.exists(f_name):
        with open(f_name, 'r', encoding='utf-8') as f:
            data = json.load(f)
            all_data.extend(data)

# Sort by week just in case
all_data.sort(key=lambda x: x['week'])

js_content = f"const courseData = {json.dumps(all_data, ensure_ascii=False, indent=2)};"

with open('data.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print("data.js created successfully.")
