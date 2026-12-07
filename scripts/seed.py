import json, ssl, sys, urllib.request, http.cookiejar, secrets, os
D = sys.argv[1]
BASE = "https://127.0.0.1:19445"
ctx = ssl._create_unverified_context()
def client():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ctx), urllib.request.HTTPCookieProcessor(cj))
    def call(method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(BASE + path, data=data, method=method,
            headers={"Content-Type": "application/json", "Origin": BASE})
        try:
            with op.open(req) as r:
                t = r.read()
                return json.loads(t) if t else {}
        except urllib.error.HTTPError as e:
            raise SystemExit(f"{method} {path}: {e.code} {e.read()[:200]}")
    return call
pw = {u: "Demo-" + secrets.token_hex(8) for u in ["admin", "alice", "bob", "carol"]}
code = open(D + "/data/setup-code").read().strip()
admin = client()
admin("POST", "/console/api/setup", {"code": code, "username": "admin", "password": pw["admin"]})
admin("POST", "/console/api/login", {"username": "admin", "password": pw["admin"]})
for u in ["alice", "bob", "carol"]:
    tmp = admin("POST", "/console/api/users", {"name": u, "admin": False})["temporary_password"]
    c = client()
    c("POST", "/console/api/login", {"username": u, "password": tmp})
    c("POST", "/console/api/password", {"current": tmp, "new": pw[u]})
admin("POST", "/console/api/engagements", {"id": "acme-corp"})
admin("POST", "/console/api/engagements", {"id": "globex-ext"})
admin("POST", "/console/api/members", {"engagement": "acme-corp", "operator": "alice", "role": "lead"})
admin("POST", "/console/api/members", {"engagement": "globex-ext", "operator": "bob", "role": "lead"})
admin("POST", "/console/api/members", {"engagement": "acme-corp", "operator": "bob", "role": "operator"})
admin("POST", "/console/api/members", {"engagement": "acme-corp", "operator": "carol", "role": "viewer"})
admin("POST", "/console/api/teams", {"name": "red-team"})
codes = {}
for u, dev in [("alice", "alice-macbook"), ("bob", "bob-kali")]:
    r = admin("POST", f"/console/api/users/{u}/enroll-codes", {"device_name": dev})
    codes[u] = r["code"]
fd = os.open(D + "/creds.json", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
os.write(fd, json.dumps({"pw": pw, "codes": codes}).encode()); os.close(fd)
print("seeded:", list(codes))
