# 빌드 머신 — build.sh 를 «묶기 · 검사 · 마무리» 로 갈라 돌린다. 검사는 멈추지 않고 끝까지 돌아 걸린 것을 한 번에 모으고, 다시 부르면 걸린 것만 돌린다
"""
검수사 2026-12-22 «빌드시스템을 만들고 그후에 빌드를 하세요» · «사용량의 불필요한 소모에 대부분이 빌드실패로 인한게 많은 부분».

부르는 법은 그대로 `bash build.sh` 다(build.sh 머리가 이 파일을 부른다). 검사를 더하는 법도 그대로 — build.sh 검사 자리에 한 줄을 넣는다.
  bash build.sh            걸린 것·바뀐 것만 돌린다(앱 소스가 그대로면 통과한 검사는 다시 안 돌린다)
  bash build.sh --full     기억을 버리고 전부 다시
  bash build.sh --check    묶기까지만 하고 검사(마무리 없음 — 배포용 아님)
  bash build.sh --list     검사 단위 목록만
  bash build.sh --jobs 4   동시에 돌리는 수

지키는 것
  · 검사를 빼지 않는다 — build.sh 검사 자리의 모든 명령이 어느 한 단위에 꼭 한 번 들어간다(안 들어가면 시작하기 전에 멈춘다).
  · 하나라도 걸리면 마무리(배포본)를 만들지 않고 끝값 1 이다.
  · 통과 기억은 «앱 소스 전체 + 그 검사가 읽는 tools 파일 + 검사 글» 이 모두 같을 때만 쓴다. 소스가 한 글자라도 바뀌면 전부 다시 돈다. 12시간이 지나도 다시 돈다.
  · 검사마다 작업 사본에서 돈다 — src/firebase.js 를 잠시 갈아 끼우는 검사가 옆 검사나 진짜 소스를 건드리지 않는다.
  · 여럿을 같이 돌리다 걸린 것은 혼자 다시 한 번 돌려 본다. 혼자서도 걸리면 진짜로 걸린 것이다(«겹침 탓»은 표에 따로 적는다).
"""
import concurrent.futures as cf, hashlib, json, os, re, shutil, subprocess, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
HOME = os.environ.get('GM_BUILD_HOME', '/var/tmp/gm_build')
TTL = 12 * 3600
UNIT_TIMEOUT = 2400
GEN_OUT = {'public/' + f for f in ('cone-cargoplan.js', 'mir-core.js', 'cone-usereq.js', 'cone-push.js', 'db-pass.js', 'cone-card.js')}
FAIL_RE = re.compile(r'^\s*(✗|✘|⛔|FAIL\b)|^\w*Error:|is not defined|배포 금지|command not found|No such file')
_print = threading.Lock()

def say(*a):
    with _print: print(*a, flush=True)

def sha(b): return hashlib.sha256(b if isinstance(b, bytes) else b.encode('utf-8')).hexdigest()
def rd(p):
    with open(p, 'rb') as f: return f.read()

# ── build.sh 읽기 ─────────────────────────────────────────────
def bash_ok(t):
    r = subprocess.run(['bash', '-n'], input=t, text=True, capture_output=True)
    return r.returncode == 0 and 'here-document' not in r.stderr

def statements(lines):
    """줄 묶음을 문장으로 가른다. else·elif·fi 를 만나면 거기서 멈춘다. 돌려줌 (문장들, 멈춘 자리)"""
    out, cur = [], []
    for n, l in enumerate(lines):
        if not cur:
            if not l.strip() or l.strip().startswith('#'): continue
            if re.match(r'^\s*(else|elif|fi)\b', l): return out, n
        cur.append(l)
        if l.endswith('\\'): continue
        if bash_ok('\n'.join(cur) + '\n'): out.append('\n'.join(cur)); cur = []
    if cur: raise SystemExit('✗ build.sh 를 가르지 못했다 — 닫히지 않은 문장: ' + cur[0][:120])
    return out, len(lines)

def flatten(stmt):
    """몸통이 큰 `if 묶기; then 검사…; else 실패; fi` 는 «묶기 || 실패» 와 몸통 문장들로 편다(한 덩어리로 줄 서지 않게)."""
    lines = stmt.split('\n')
    if not re.match(r'^\s*if\b', lines[0]): return [stmt]
    ti = next((i for i, l in enumerate(lines) if re.search(r';\s*then\s*$', l)), None)
    if ti is None: return [stmt]
    body, e = statements(lines[ti + 1:])
    rest = lines[ti + 1 + e:]
    if len(body) <= 4 or not rest or not re.match(r'^\s*else\s*$', rest[0]) or not re.match(r'^\s*fi\b', rest[-1]): return [stmt]
    cond = re.sub(r'^\s*if\s+', '', '\n'.join(lines[:ti + 1]), count=1)
    cond = re.sub(r';\s*then\s*$', '', cond)
    head = cond + ' || {\n' + '\n'.join(rest[1:-1]) + '\n}'
    if not bash_ok(head + '\n'): return [stmt]
    out = [head]
    for b in body: out += flatten(b)
    return out

def load():
    #  가르기는 bash 문법 검사로 하나씩 확인해 느리다(약 1분) — build.sh 와 이 파일이 그대로면 앞서 가른 것을 쓴다
    k = os.path.join(HOME, 'plan_' + sha(rd('build.sh') + rd(__file__))[:20] + '.json')
    if os.path.exists(k): return json.load(open(k))
    v = _load(); os.makedirs(HOME, exist_ok=True); json.dump(v, open(k, 'w')); return v

def _load():
    L = rd('build.sh').decode('utf-8').split('\n')
    def mark(rx, what):
        i = [n for n, l in enumerate(L) if re.search(rx, l)]
        if len(i) != 1: raise SystemExit(f'✗ build.sh 자리표 «{what}» 가 {len(i)}개다(하나여야 한다)')
        return i[0]
    a, s, b, c = mark(r'^#@ 묶기', '묶기'), mark(r'^#@ 맞춤 끝', '맞춤 끝'), mark(r'^#@ 검사', '검사'), mark(r'^#@ 마무리', '마무리')
    sync, make, finish = '\n'.join(L[a:s]), '\n'.join(L[s:b]), '\n'.join(L[c:])
    st, e = statements(L[b:c])
    if e != c - b: raise SystemExit('✗ build.sh 검사 자리에 짝 없는 else·fi 가 있다')
    flat = []
    for x in st: flat += flatten(x)
    return sync, make, finish, flat

def units_of(flat):
    """변수를 나눠 쓰는 문장들을 처음부터 끝까지 한 단위로 묶는다."""
    n = len(flat)
    clean = [bool(re.fullmatch(r'\s*rm -f ("?\$\{?\w+\}?"?\s*)+(#.*)?', x)) for x in flat]
    asg = {}
    for i, x in enumerate(flat):
        for v in re.findall(r'^\s*([A-Za-z_]\w*)=', x, re.M): asg.setdefault(v, []).append(i)
    span = list(range(n))
    def find(i):
        while span[i] != i: span[i] = span[span[i]]; i = span[i]
        return i
    asg.pop('BUILT_CSS', None)   # 머신이 모든 단위에 넣어 준다 — 이것으로 묶이면 큰 덩어리가 된다
    for v, defs in asg.items():
        use = [i for i, x in enumerate(flat) if not clean[i] and re.search(r'\$\{?' + v + r'\b', x)]
        #  같은 이름을 여러 번 새로 쓰면(다시 mktemp) 그 사이끼리만 묶는다
        ds = [d for d in defs if not clean[d]]
        for k, d in enumerate(ds):
            hi = ds[k + 1] if k + 1 < len(ds) else n
            us = [u for u in use if d <= u < hi]
            for j in us: span[find(j)] = find(d)
    #  진짜 소스를 잠시 고치는 문장(변수를 안 부르는 sed 등)은 바로 앞 문장과 한 몸이다
    for i in range(1, n):
        if re.search(r'\bsed -i\b|>\s*src/|\bcp\b[^\n]* src/', flat[i]) and not re.search(r'\.fbbak" && cp', flat[i]): span[find(i)] = find(i - 1)
    g = {}
    for i in range(n):
        if not clean[i]: g.setdefault(find(i), []).append(i)
    out = []
    for idx in sorted(g.values(), key=lambda v: v[0]):
        txt = '\n'.join(flat[i] for i in idx)
        names = [m for m in re.findall(r'tools/([\w.-]+?)\.(?:cjs|mjs|js|jsx|py)', txt)]
        run = re.findall(r'node\s+(?:"[^"]*"\s+)?tools/([\w.-]+?)\.(?:cjs|mjs)', txt)
        out.append({'id': sha(txt)[:16], 'name': re.sub(r'[^\w.-]+', '_', (run or names or ['짧은검사_' + txt.strip()[:24]])[0]) + (lambda m: '_' + m[1] if m else '')(re.search(r'(?:smoke_regress\.cjs "\$PWD"|smoke_skin500\.cjs "\$BUILT_CSS") ([\w/]+)', txt)).replace('/', '-'), 'more': max(0, len(set(run)) - 1), 'text': txt})
    seen = {}
    for u in out:   # 같은 글이 두 번이면 번호로 가른다
        k = u['id']; seen[k] = seen.get(k, 0) + 1
        if seen[k] > 1: u['id'] = f'{k}_{seen[k]}'
    return out

# ── 자국(해시) ────────────────────────────────────────────────
def files_of(top, skip=()):
    for d, ds, fs in os.walk(top):
        ds[:] = [x for x in ds if x not in ('node_modules', '.git') and os.path.relpath(os.path.join(d, x), ROOT) not in skip]
        for f in fs: yield os.path.relpath(os.path.join(d, f), ROOT)

def is_doc(p): return p.endswith('.md') and (os.sep not in p or p.startswith('docs' + os.sep))

def source_sig():
    """앱 소스 전체의 자국 — tools·build.sh 는 검사마다 따로 보고, 빌드가 만들어 내는 것은 뺀다."""
    pub = {os.path.basename(p) for p in files_of('public')}
    h = hashlib.sha256()
    for p in sorted(files_of('.')):
        t = p.split(os.sep)[0]
        if t in ('assets', 'dist', 'dist_kakao', 'dist_helper', 'tools', 'tally_templates', 'mir_art', 'somi-sprite', 'card') or p in GEN_OUT: continue
        if os.sep not in p and (p in pub or p in ('build.sh', 'index.html', 'index.html.production.bak')): continue   # 루트 사본·산출물
        if is_doc(p): continue   # 글 문서는 앱이 아니다 — 그것을 읽는 검사에만 딸려 간다(Tools)
        h.update(p.encode()); h.update(rd(p))
    h.update(subprocess.run(['node', '-v'], capture_output=True).stdout)
    return h.hexdigest()

class Tools:
    """검사가 읽는 tools 파일을 이름으로 따라간다(그 파일이 부르는 파일까지)."""
    def __init__(self):
        self.h, self.txt, self.dirs = {}, {}, {}
        for p in files_of('tools'):
            b = rd(p); self.h[p] = sha(b)
            if os.path.dirname(p) == 'tools' and p.rsplit('.', 1)[-1] in ('cjs', 'mjs', 'js', 'jsx', 'py', 'json', 'md', 'sh'): self.txt[os.path.basename(p)] = b.decode('utf-8', 'ignore') if len(b) < 3_000_000 else ''
            elif os.path.dirname(p) != 'tools': self.dirs.setdefault(p.split(os.sep)[1], []).append(p)
        for p in files_of('.'):
            if is_doc(p): self.h['tools/' + os.path.basename(p)] = sha(rd(p)); self.txt.setdefault(os.path.basename(p), '')
        self.stem = {}
        for f in self.txt: self.stem.setdefault(re.sub(r'\.\w+$', '', f), []).append(f)
        self.rx = re.compile(r'[A-Za-z0-9_]+(?:[.-][A-Za-z0-9_]+)*')
        self.ref = {f: self._ref(t) for f, t in self.txt.items()}
        self.build = sha(rd('build.sh'))
    def _ref(self, t):
        w = set(self.rx.findall(t)); r = set()
        for x in w:
            if x in self.txt: r.add(x)
            for y in self.stem.get(x, ()): r.add(y)
            if x in self.dirs: r.add('/' + x)
        if 'build.sh' in w or 'build.sh' in t: r.add('!build')
        return r
    def sig(self, text):
        todo, seen = list(self._ref(text)), set()
        while todo:
            x = todo.pop()
            if x in seen: continue
            seen.add(x)
            if x in self.ref: todo += self.ref[x]
        h = hashlib.sha256(text.encode())
        for x in sorted(seen):
            if x == '!build': h.update(self.build.encode())
            elif x[0] == '/': [h.update((p + self.h[p]).encode()) for p in sorted(self.dirs[x[1:]])]
            else: h.update((x + self.h['tools/' + x]).encode())
        return h.hexdigest()

# ── 돌리기 ────────────────────────────────────────────────────
PRE = 'set -e\nexport TZ=Asia/Seoul GM_MACHINE=1\nmkdir -p /dev/shm/hometmp\n_restore_fb() { :; }\n'   # 스텁 되돌리기는 사본을 통째로 맞추는 mirror 가 한다
VARS = ('APPVER', 'JSFILE', 'REFJS', 'REFCSS', '_MIRKB', '_URKB', '_CPKB', '_DPKB', '_PRE')

def run_bash(script, cwd, log, timeout=None):
    with open(log, 'w', encoding='utf-8') as f:
        p = subprocess.Popen(['bash', '-c', script, 'build'], cwd=cwd, stdout=f, stderr=subprocess.STDOUT, start_new_session=True)
        try: return p.wait(timeout)
        except subprocess.TimeoutExpired:
            f.write(f'\n✗ {timeout}초 안에 안 끝나 멈췄다\n'); return 124
        finally:
            try: os.killpg(p.pid, 9)
            except ProcessLookupError: pass

def mirror(a, b):
    """a 를 b 로 똑같이 — 달라진 것만 옮기고 남는 것은 지운다(node_modules·.git 은 뺀다)."""
    top = a
    def go(a, b):
        os.makedirs(b, exist_ok=True)
        skip = ('node_modules', '.git') if a == top else ()
        src = {e.name: e for e in os.scandir(a) if e.name not in skip}
        for e in os.scandir(b):
            if e.name in skip: continue
            s = src.get(e.name)
            if s is None or s.is_dir(follow_symlinks=False) != e.is_dir(follow_symlinks=False):
                shutil.rmtree(e.path) if e.is_dir(follow_symlinks=False) else os.remove(e.path)
        for n, e in src.items():
            t = os.path.join(b, n)
            if e.is_dir(follow_symlinks=False): go(e.path, t); continue
            x = e.stat(follow_symlinks=False)
            try:
                y = os.stat(t, follow_symlinks=False)
                if y.st_size == x.st_size and y.st_mtime_ns == x.st_mtime_ns: continue
            except FileNotFoundError: pass
            shutil.copy2(e.path, t, follow_symlinks=False)
    go(a, b)

def tree(i, work):
    d = os.path.join(work, f'w{i}')
    os.makedirs(d, exist_ok=True)
    mirror(ROOT, d)
    for x in ('node_modules', '.git'):
        s, t = os.path.realpath(os.path.join(ROOT, x)) if x == 'node_modules' else os.path.join(ROOT, x), os.path.join(d, x)
        if os.path.lexists(t) or not os.path.exists(s): continue
        if os.path.isfile(s): shutil.copy(s, t)
        else: os.symlink(s, t)
    return d

def tail_fail(log):
    t = rd(log).decode('utf-8', 'ignore').split('\n')
    hit = [l.strip() for l in t if FAIL_RE.search(l)]
    return [x[:260] for x in (hit or [l for l in t if l.strip()][-4:])[:6]]

def main():
    A = sys.argv[1:]
    full, only_check = '--full' in A, '--check' in A
    jobs = int(A[A.index('--jobs') + 1]) if '--jobs' in A else max(2, 2 * (os.cpu_count() or 2))   # 검사는 기다리는 시간이 대부분이다
    sync, make, finish, flat = load()
    U = units_of(flat)
    n1 = sum(len(re.findall(r'\bnode\s+tools/|\bnode\s+"', x)) for x in flat); n2 = sum(len(re.findall(r'\bnode\s+tools/|\bnode\s+"', u['text'])) for u in U)
    raw = len(re.findall(r'\bnode\s+tools/|\bnode\s+"', re.sub(r'(?m)^\s*#.*$', '', rd('build.sh').decode().split('#@ 검사', 1)[1].split('#@ 마무리', 1)[0])))
    if not (n1 == n2 == raw): raise SystemExit(f'✗ 검사가 새거나 겹쳤다 — build.sh {raw} · 편 것 {n1} · 단위 {n2}')
    if '--list' in A:
        for u in U: print(u['id'], u['name'], f"외 {u['more']}" if u['more'] else '')
        print(f'단위 {len(U)} · 검사 명령 {raw}'); return 0
    key = sha(ROOT)[:10]; work = os.path.join(HOME, key); logs = os.path.join(work, 'logs'); os.makedirs(logs, exist_ok=True)
    stp = os.path.join(work, 'state.json')
    try: S = json.load(open(stp))
    except Exception: S = {}
    if full: S = {'dur': S.get('dur', {}), 'solo': S.get('solo', [])}
    S.setdefault('pass', {}); S.setdefault('dur', {}); S.setdefault('bad', []); S.setdefault('solo', [])
    lock = threading.Lock()
    def save():
        with lock:
            json.dump(S, open(stp + '.t', 'w')); os.replace(stp + '.t', stp)
    t0 = time.time(); T = lambda: f'{int(time.time() - t0) // 60}분 {int(time.time() - t0) % 60:02d}초'

    # 1) 만들어 내는 파일 — 사람이 기억하지 않는다
    for f, cmd in (('src/skinText.css', ['node', 'tools/gen_skin_text.cjs', '--write']), ('src/brightLight.css', ['node', 'tools/gen_bright_light.cjs', '--write'])):
        old = rd(f); r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode: say(f'✗ {f} 생성 실패\n' + (r.stdout + r.stderr)[-400:]); return 1
        if rd(f) != old: say(f'· {f} 를 새 소스에 맞춰 다시 만들었다')
    # 2) 판 맞춤 → 묶기(소스가 그대로면 앞서 묶은 것을 쓴다)
    if run_bash(PRE + sync, ROOT, logs + '/_sync.log'): say('✗ 판 맞춤에서 멈춤'); [say('   ' + x) for x in tail_fail(logs + '/_sync.log')]; return 1
    sig = source_sig(); mk = sha(sig + sync + make)
    def out_sig():
        h = hashlib.sha256()
        for p in sorted(list(files_of('assets')) + list(files_of('dist')) + ['index.html']):
            if os.path.exists(p): h.update(p.encode()); h.update(rd(p))
        return h.hexdigest()
    envf = os.path.join(work, 'env.sh')
    if S.get('make') == [mk, out_sig() if os.path.isdir('dist') else ''] and os.path.exists(envf): say('① 묶기 — 소스가 그대로라 앞서 묶은 것을 쓴다')
    else:
        dump = '\n{ declare -p ' + ' '.join(VARS) + f' 2>/dev/null || true; }} > "{envf}"\n'
        if run_bash(PRE + 'APPVER=$(grep -E "^export const APP_VERSION" src/utils.js | sed -E "s/.*=\\s*[\'\\"]([^\'\\"]+)[\'\\"].*/\\1/")\n' + make + dump, ROOT, logs + '/_make.log'):
            say(f'✗ 묶기에서 멈춤({T()})'); [say('   ' + x) for x in tail_fail(logs + '/_make.log')]; say('   기록 ' + logs + '/_make.log'); return 1
        S['make'] = [mk, out_sig()]; save(); say(f'① 묶기 끝 — {T()}')
    # 3) 검사 — 끝까지
    tl = Tools(); now = time.time(); need = []
    for u in U:
        u['sig'] = sha(S['make'][0] + tl.sig(u['text']))
        p = S['pass'].get(u['id'])
        if not (p and p[0] == u['sig'] and now - p[1] < TTL): need.append(u)
    bad0 = set(S['bad']); need.sort(key=lambda u: (u['id'] not in bad0, -S['dur'].get(u['id'], 60)))
    say(f'② 검사 {len(U)}단위 가운데 {len(need)}단위를 돌린다(기억 {len(U) - len(need)}) · 동시에 {jobs}')
    free = list(range(jobs)); cv = threading.Condition(); prog = [0]
    def one(u, slot=None):
        try: return _one(u, slot)
        except Exception as e:   # 머신 쪽 탈도 그 검사 하나의 실패로 센다(나머지는 계속 돈다)
            u.setdefault('log', f"{logs}/{u['id']}.err")
            with open(u['log'], 'a') as f: f.write(f'\n✗ 빌드 머신 오류 — {type(e).__name__}: {e}\n')
            return 1
    def _one(u, slot):
        with cv:
            while slot is None and not free: cv.wait()
            i = slot if slot is not None else free.pop()
        try:
            d = tree(i, work); log = f"{logs}/{u['name']}_{u['id']}.log"; s = time.time()
            rc = run_bash(PRE + f'[ -f "{envf}" ] && . "{envf}"\nBUILT_CSS=$(ls -t assets/index-*.css 2>/dev/null | head -1)\nVERSION="$APPVER"\n' + u['text'] + '\n', d, log, UNIT_TIMEOUT)
            with lock: S['dur'][u['id']] = round(time.time() - s, 1)
            u['log'] = log
            if rc == 0:
                with lock: S['pass'][u['id']] = [u['sig'], time.time()]
            save()
            prog[0] += 1
            if prog[0] % 60 == 0: say(f'   … {prog[0]}/{len(need)} ({T()})')
            return rc
        finally:
            if slot is None:
                with cv: free.append(i); cv.notify()
    #  겹치면 헛걸리던 검사(자취 solo)는 나머지가 다 끝난 뒤 하나씩 — 두 번 도는 값을 없앤다
    solo = [u for u in need if u['id'] in set(S['solo'])]; many = [u for u in need if u['id'] not in set(S['solo'])]
    with cf.ThreadPoolExecutor(jobs) as ex: rcs = list(ex.map(one, many))
    first = [u for u, rc in zip(many, rcs) if rc]
    lone = [u for u in solo if one(u, 0)]
    bad, flaky = [], []
    if first: say(f'   걸린 {len(first)}단위를 혼자 다시 본다({T()})')
    for u in first:
        say('   · ' + u['name'], *tail_fail(u['log'])[:1]); (bad if one(u, 0) else flaky).append(u)
    bad += lone
    S['bad'] = [u['id'] for u in bad]; save()
    if flaky: S['solo'] = sorted(set(S['solo']) | {u['id'] for u in flaky}); save()   # 다음부터는 겹치지 않는 자리에서 처음부터 혼자 돈다
    if flaky: say('   겹쳐 돌 때만 걸리고 혼자서는 통과 — ' + ', '.join(u['name'] for u in flaky))
    if bad:
        say(f'✗ 걸린 검사 {len(bad)}단위 — 배포 금지({T()}). 모두 고친 뒤 bash build.sh 를 다시 부르면 이것부터 돈다')
        for u in bad:
            say(f"\n■ {u['name']}  기록 {u['log']}"); [say('   ' + x) for x in tail_fail(u['log'])]
        return 1
    say(f'② 검사 {len(U)}단위 모두 통과 — {T()}')
    if only_check: say('검사만 했다 — 배포본은 만들지 않았다'); return 0
    # 4) 마무리
    if run_bash(PRE + f'. "{envf}"\n' + finish, ROOT, logs + '/_finish.log'):
        say('✗ 마무리에서 멈춤'); [say('   ' + x) for x in tail_fail(logs + '/_finish.log')]; return 1
    if not re.search(rb'initializeApp\(firebaseConfig\)', rd('src/firebase.js')): say('✗ src/firebase.js 가 진짜 소스가 아니다'); return 1
    if source_sig() != sig: say('✗ 도는 동안 앱 소스가 바뀌었다 — 다시 부르십시오'); return 1
    say(f'③ 배포본 완성 — 전체 {T()}'); return 0

if __name__ == '__main__': sys.exit(main())
