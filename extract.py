import re

def extract_links(pdf_path):
    try:
        with open(pdf_path, "rb") as f:
            content = f.read()
        links = set(re.findall(rb'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', content))
        for link in links:
            print(link.decode('utf-8', errors='ignore'))
    except Exception as e:
        print(f"Error: {e}")

print("Links in Desktop PDF")
extract_links(r"c:\Users\DELL\OneDrive\Desktop\MY_final_cv_khushi.pdf")
print("---")
print("Links in Downloads PDF")
extract_links(r"c:\Users\DELL\Downloads\CV_Khushi_Sharma.pdf")
