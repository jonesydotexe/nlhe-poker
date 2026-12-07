from pathlib import Path
root=Path(__file__).resolve().parent
import json, re
roadmap = root/'frontend/roadmap.js'
source = roadmap.read_text()
source = re.sub(r'const roadmap_data=.*?;\n', lambda _: 'const roadmap_data='+json.dumps(json.loads((root/'roadmap.json').read_text()),ensure_ascii=False)+';\n', source, count=1)
roadmap.write_text(source)
changelog = root/'frontend/changelog.js'
source = changelog.read_text()
source = re.sub(r'const release_history=.*?;\n', lambda _: 'const release_history='+json.dumps(json.loads((root/'changelog.json').read_text()),ensure_ascii=False)+';\n', source, count=1)
changelog.write_text(source)
# Count maintained text sources, not generated standalone bundles.
files=[p for p in root.rglob('*') if p.is_file() and p.suffix in {'.js','.py','.html','.css','.json','.md'} and not re.fullmatch(r'nlhe-v[\w.\-]+\.html',p.name)]
counts={p:len(p.read_text().splitlines()) for p in files}
metrics=dict(total=sum(counts.values()),code=sum(n for p,n in counts.items() if p.suffix in {'.js','.py','.html','.css'}),files=len(files),tests=sum(p.relative_to(root).parts[0]=='tests' and p.suffix in {'.js','.py'} for p in files))
source=changelog.read_text()
changelog.write_text(re.sub(r'const codebase_metrics=.*?;\n',lambda _: 'const codebase_metrics='+json.dumps(metrics)+';\n',source,count=1))
print(metrics)
html=(root/"index.html").read_text()
for name in ['backend/wallet.js', 'backend/engine.js', 'frontend/table-state.js', 'backend/opponents.js', 'frontend/table.js', 'backend/assessment.js', 'frontend/review.js', 'backend/learning.js', 'frontend/learning.js', 'frontend/controls.js', 'backend/analytics.js', 'frontend/hand-history.js', 'frontend/wallet.js', 'frontend/navigation.js', 'frontend/changelog.js', 'frontend/roadmap.js', 'frontend/appearance.js', 'backend/examination.js', 'frontend/examination.js', 'frontend/maths.js']:
    html=html.replace('<script src="'+name+'"></script>', "<script>"+(root/name).read_text()+"</script>")
(root/"nlhe-v1.0.0-rc.3.html").write_text(html)
