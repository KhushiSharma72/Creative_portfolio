import re
try:
    with open(r"c:\Users\DELL\OneDrive\Desktop\MY_final_cv_khushi.pdf", "rb") as f:
        text = f.read().decode('charmap', errors='ignore')
    links = set(re.findall(r'https://[^\s\)`"\'<]+', text))
    with open("urls.txt", "w") as f:
        for l in links: f.write(l + "\n")
except Exception as e:
    print(e)
