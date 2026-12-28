"""Emit width and single-layer horizontal spacing markers."""
from itertools import combinations

def evaluate(case):
    ids = 'ABDCV'
    layers = ['M1','M1','M1','M2','VIA']
    width = {'M1':case['width'],'M2':3,'VIA':2}
    space = {'M1':case['space'],'M2':2}
    records = []
    geom = dict(zip(ids,case['rects']))
    for name,layer in zip(ids,layers):
        value = min(geom[name][2:])
        if value < width[layer]:
            records.append(dict(type='width',layer=layer,shapes=[name],value=value,limit=width[layer]))
    for layer,limit in space.items():
        names = [name for name,l in zip(ids,layers) if l==layer]
        for pair in combinations(names,2):
            a,b = sorted(pair,key=lambda name:geom[name][0])
            x,y,w,h = geom[a]
            xx,yy,ww,hh = geom[b]
            if y>=yy+hh or yy>=y+h:
                continue
            gap = max(0,xx-(x+w))
            if gap < limit:
                records.append(dict(type='space',layer=layer,shapes=[a,b],value=gap,limit=limit))
    return records

if __name__ == '__main__':
    sample = dict(rects=[[2,2,8,4],[11,2,4,3],[18,2,1,6],[4,8,10,4],[5,3,2,2]],width=3,space=2)
    print(evaluate(sample))
