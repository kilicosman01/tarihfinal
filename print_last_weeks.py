import json

with open('extracted_content.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

with open('last_weeks.txt', 'w', encoding='utf-8') as out:
    for item in data:
        if item['week'] in [13, 14]:
            out.write(f"--- Week {item['week']} ({item['filename']}) ---\n")
            out.write(item['content'])
            out.write("\n\n")
