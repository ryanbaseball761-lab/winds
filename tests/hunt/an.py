import json,re,sys,glob,collections
files=sys.argv[1:] or sorted(glob.glob('/tmp/col/[ck]-*.json'))
R=collections.defaultdict(dict)
def add(cat,line,f,src):
    k=line[:220]
    if k not in R[cat]: R[cat][k]=(src,f)
for fn in files:
    try: C=json.load(open(fn))
    except Exception as e: print('skip',fn,e); continue
    F=C['facts']; src=fn.split('/')[-1]
    for key,fis in C['lines'].items():
        tag,line=key.split('|',1); f=F[fis[0]] if fis else {}
        low=line.lower()
        # A lint
        if re.search(r'\bundefined\b|\bNaN\b|\[object |\bnull\b',line): add('lint:bad-token',key,f,src)
        m=re.search(r'\b(\w{3,})\s+\1\b',line,re.I)
        if m and m.group(1).lower() not in ('that','had','very','far','bye','no','so','knock','tick','beep'): add('lint:double-word',key,f,src)
        if re.search(r'\b1 (passengers|hours|flights|days|lessons|jobs|minutes|runs|landings|islands|airports|stars)\b',line): add('lint:plural',key,f,src)
        if re.search(r"\b\w+s's\b",line): add('lint:ss-possessive',key,f,src)
        if re.search(r'\b([A-Z][\w\'’-]+(?: [A-Z][\w\'’-]+)*) in \1\b',line): add('lint:X-in-X',key,f,src)
        if re.search(r' ,|,,|\.\.(?!\.)| \.(?!\d)|\(\s*\)|\$-|· ·|^·|·$',line.strip()): add('lint:punct',key,f,src)
        if re.search(r'\ban [bcdfgjklmnpqrstvwxyz]\w',line) and not re.search(r'\ban (hour|honest|heir|MSFS|NDB|FBO|RNAV|ILS|LZ|SR|MD|NTSB|X)',line): add('lint:an',key,f,src)
        if re.search(r'\ba [aeio]\w',line,re.I) and not re.search(r'\ba (one|once|euro|eu|uni|use|us)',line,re.I) and re.search(r'(?<![A-Za-z])a [aeio]',line): add('lint:a',key,f,src)
        # B gone characters
        g=f.get('gone',{})
        for who,nm in [('dez','Dez'),('tico','Tico'),('mari','Mari'),('castillo','Castillo')]:
            if g.get(who)==1 and re.search(r'\b'+nm+r'\b',line) and tag in ('header','main','sheet','toast'):
                add('gone:'+who,key,f,src)
        # C time
        h=((f.get('clock') or 0)%1440)/60
        if tag in ('header','main','sheet','toast','cut'):
            if re.search(r'\bgood morning\b|\bthis morning\b',low) and h>=13: add('time:morning-late',key,f,src)
            if re.search(r'\bgood (evening|night)\b|\btonight\b|\bthis evening\b',low) and 5<=h<12: add('time:evening-early',key,f,src)
            if re.search(r'\bsunrise\b|\bdawn\b',low) and 9<=h<=17: add('time:dawn-midday',key,f,src)
        # D chapter counter
        m=re.search(r'Chapter (\d+) of (\d+)',line)
        if m and int(m.group(1))>int(m.group(2)): add('chapter>total',key,f,src)
for cat,d in sorted(R.items()):
    print('=====',cat,len(d))
    for k,(src,f) in list(d.items())[:40]:
        print('  ',src,'| day',f.get('day'),'%02d:%02d'%(((f.get('clock') or 0)%1440)//60,(f.get('clock') or 0)%60),'loc',f.get('loc'),'view',f.get('view'),'ch',f.get('ch'),'|',k[:200])
# ---- H/I: aircraft and location claims
AP=json.load(open('/tmp/jobs/ap.json'))
ACRE={'C172':r'Skyhawk|\b172\b','C152':r'\b152\b','DA40':r'DA40|Diamond','G36':r'Bonanza','C208':r'Caravan','DHC6':r'Twin Otter','KA350':r'King Air','CJ4':r'CJ4|Citation','SF50':r'Vision Jet','B38M':r'\b737\b','A320':r'A320|A321','B748':r'\b747\b','DC3':r'DC-3','PC6':r'Porter','TBM':r'TBM','PC12':r'PC-12','BE58':r'Baron'}
R2=collections.defaultdict(dict)
for fn in files:
    try: C=json.load(open(fn))
    except: continue
    F=C['facts']; src=fn.split('/')[-1]
    for key,fis in C['lines'].items():
        tag,line=key.split('|',1)
        for fi in fis[:3]:
            f=F[fi]; a=f.get('active')
            if f.get('view')=='flight' and a and tag=='main' and a.get('ac'):
                fam=[k for k,rx in ACRE.items() if re.search(rx,line)]
                acs=a['ac']
                if fam and not any(acs==k or acs.startswith(k[:3]) for k in fam) and len(line)>40:
                    R2['ac-mismatch'].setdefault(line[:200],(src,acs,a.get('story'),a.get('t')))
            m=re.search(r"\b(?:here in|here on|You're in|you're on|Welcome to) ([A-Z][\w'’. -]+)",line)
            if m and f.get('loc') in AP:
                here=(AP[f['loc']]['place']+' '+AP[f['loc']]['isl']).lower()
                nm=m.group(1).strip().split(' ')[0].lower()
                if nm not in here and tag in ('main','header'): R2['loc-mismatch'].setdefault(line[:200],(src,f['loc'],f.get('view')))
for cat,d in R2.items():
    print('=====',cat,len(d))
    for k,v in list(d.items())[:40]: print('  ',v,'|',k)
