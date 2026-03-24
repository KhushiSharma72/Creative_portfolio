import urllib.request
import fitz

url = "https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_mJtGCFcZDWWfwpJCT_1750829957670_completion_certificate.pdf"
pdf_path = "forage_cert.pdf"
png_path = "public/forage-certificate.png"

print("Downloading PDF...")
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as response, open(pdf_path, 'wb') as out_file:
    out_file.write(response.read())

print("Converting to PNG...")
doc = fitz.open(pdf_path)
page = doc.load_page(0)
pix = page.get_pixmap(dpi=150)
pix.save(png_path)
print("Done!")
