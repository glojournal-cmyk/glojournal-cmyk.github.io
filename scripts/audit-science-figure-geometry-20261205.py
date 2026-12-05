"""Check actual SVG source, numeric geometry and figure-key consistency."""
import json
import xml.etree.ElementTree as ET
from pathlib import Path
from math import isclose
from collections import Counter
root=Path("qa-staging/science-visuals-20261205")
ns={"s":"http://www.w3.org/2000/svg"}
manifest=json.loads(Path("qa-staging/current-main-science-visual-draft-20261205.json").read_text())
figures={}
for f in sorted(root.glob("*.svg")):
    svg=ET.parse(f).getroot()
    assert svg.attrib["viewBox"]=="0 0 640 360", f
    assert svg.attrib.get("aria-label"), f
    assert not svg.findall(".//s:script",ns), f
    figures[f.name]=svg
assert len(figures)==6
def nodes(file,tag):
    return figures[file].findall(".//s:"+tag,ns)
def texts(file):
    return [e.text for e in nodes(file,"text")]
def close(a,b):
    assert isclose(a,b,abs_tol=1e-6), (a,b)
q={r["question"]["id"].split("-visual-20261205-")[-1]:r["question"] for r in manifest["rows"]}
def val(id,expected): close(q[id]["answer"]["value"],expected)
# Read horizontal measurement lines and scale bar from source geometry.
ls=nodes("microscopy-scale.svg","line")
def width_at(y):
    matches=[float(e.attrib["x2"])-float(e.attrib["x1"]) for e in ls if float(e.attrib["y1"])==float(e.attrib["y2"])==y]
    assert len(matches)==1, (y,matches)
    return matches[0]
assert "10 μm" in texts("microscopy-scale.svg")
val("scale-length-a",width_at(164)/width_at(320)*10)
val("scale-length-b",width_at(253)/width_at(320)*10)
# Two fields each contain ten cells; four crossed lines per mitotic cell.
cells=Counter("A" if float(e.attrib["cx"])<320 else "B" for e in nodes("mitosis-samples.svg","circle") if e.attrib["r"]=="21")
crosses=Counter("A" if float(e.attrib["x1"])<320 else "B" for e in nodes("mitosis-samples.svg","line") if e.attrib.get("stroke-width")=="3")
assert cells=={"A":10,"B":10} and crosses=={"A":12,"B":20}
val("sample-a-index",crosses["A"]/4/cells["A"]*100)
assert crosses["B"]/cells["B"]>crosses["A"]/cells["A"]
assert "B" in q["compare-samples"]["answer"]["accepted"]
# Read actual aligned letters and determine missing pair and GC count.
letters=nodes("dna-pairing.svg","text")
a=[e.text for e in letters if e.attrib.get("y")=="102"]
b=[e.text for e in letters if e.attrib.get("y")=="236" and e.text in {"A","C","G","T","?"}]
assert len(a)==len(b)==5 and b.count("?")==1
complement={"A":"T","T":"A","G":"C","C":"G"}
missing=complement[a[b.index("?")]]
assert missing in q["missing-base"]["answer"]["accepted"]
b[b.index("?")]=missing
assert all(complement[x]==y for x,y in zip(a,b))
val("gc-pairs",sum(x in ("G","C") for x in a))
# Decode plotted coordinates according to the actual axis limits.
def points(file,xmax,ymin,ymax):
    poly=nodes(file,"polyline")
    assert len(poly)==1
    p=[]
    for pair in poly[0].attrib["points"].split():
        x,y=map(float,pair.split(","))
        p.append(((x-94)/480*xmax,ymin+(283-y)/225*(ymax-ymin)))
    assert len(nodes(file,"circle"))==len(p)
    return p
p=points("osmosis-graph.svg",0.5,-10,15)
assert len(p)==6
val("isotonic-graph",next(x for x,y in p if abs(y)<1e-6))
val("mass-change-graph",next(y for x,y in p if isclose(x,.4)))
p=points("photosynthesis-graph.svg",50,0,6)
assert len(p)==6
max_y=max(y for x,y in p)
val("photo-plateau",next(x for x,y in p if isclose(y,max_y)))
val("photo-rate-difference",next(y for x,y in p if isclose(x,30))-next(y for x,y in p if isclose(x,10)))
assert {"A","B","C"}<=set(texts("specialised-cell.svg"))
assert "sperm cell" in q["specialised-cell-identify"]["answer"]["accepted"]
assert "flagellum" in q["specialised-cell-tail"]["answer"]["accepted"]
for r in manifest["rows"]:
    assert Path(r["asset"]).name in figures
    assert r["question"]["stimulus"]["image"]=="/"+r["asset"]
print("FIGURE_SOURCE_QA "+json.dumps({"validXML":len(figures),"figureDependentQuestions":len(q),"geometryAndKeys":"PASS","realMicrographs":0,"deviceRender":"NOT_TESTED"}))
