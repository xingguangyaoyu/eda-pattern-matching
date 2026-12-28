"""Lab 07. Complete the four functions, then run python practice.py.
Each rectangle is [x0, y0, x1, y1]. Coordinates are in grid units.
"""
import json
from pathlib import Path

def margins(v, r):
    """Return signed left, right, bottom and top differences."""
    pass

def passes(v, metals, limit):
    """Return True if a single rectangle encloses the via at the limit."""
    pass

def markers(results):
    """Count failures from pairs of M1 and M2 pass flags."""
    pass

def multi_layer_via_check(data):
    def rects(layer):
        return [[s[k] for k in ('x0','y0','x1','y1')]
                for s in data['shapes'] if s['layer']==layer]
    flags = [[passes(v, rects(k), data['rules']['min_enclosure']['VIA_in_'+k])
              for k in ('M1', 'M2')] for v in rects('VIA')]
    return dict(m1_ok=all(a for a,b in flags), m2_ok=all(b for a,b in flags),
                enclosure_markers=markers(flags))

if __name__ == '__main__':
    assert margins([5,3,7,5],[2,2,10,6]) == [3,3,1,1]
    assert passes([5,3,7,5],[[4,3,14,7]],1) is False
    assert passes([5,3,7,5],[[4,2,14,6]],1)
    assert markers([[True,False],[False,False]]) == 3
    data = json.loads(Path(__file__).with_name('tiny_patterns.json').read_text())
    assert multi_layer_via_check(data) == dict(m1_ok=True,m2_ok=False,enclosure_markers=1)
    print('Passed')
