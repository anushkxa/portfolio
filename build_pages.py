"""Build the portfolio with the bundled recording."""
from pathlib import Path
import re
import shutil
import sys

root = Path(__file__).resolve().parent
out = root / '_site'
out.mkdir(exist_ok=True)
if any(out.iterdir()):
    sys.exit("Use an empty _site folder for the public build.")

html = (root / 'index.html').read_text(encoding='utf-8')
js = (root / 'studio.js').read_text(encoding='utf-8')
for name in ['index.html','studio.js','The Police - Every Breath You Take.mp3','rain.js','style.css','resume.pdf',*set(re.findall(r'[a-f0-9]{32}\.jpg',html+js))]:
    shutil.copyfile(root/name,out/name)
print('Prepared',len(list(out.iterdir())),'public files.')
