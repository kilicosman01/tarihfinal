import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

start_week = int(sys.argv[1])
end_week = int(sys.argv[2])
output_file = sys.argv[3]

with open('extracted_content.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

with open(output_file, 'w', encoding='utf-8') as out:
    for item in data:
        if start_week <= item['week'] <= end_week:
            out.write(f"=== WEEK {item['week']} ===\n")
            out.write(item['content'])
            out.write("\n\n")
