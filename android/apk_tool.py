#!/usr/bin/env python3
"""Builds a new signed APK WITHOUT the Android SDK, from the last APK: same resources and classes.dex (use it only when no Java changed), the new index.html as the
asset, the version in the binary manifest raised, signed v1 (jarsigner) + v2 (this file) with android/debug.keystore, so it installs over the old one (same key).
Normally android/build.sh is the real build; this is the way out when the SDK is not there (v1.316). Run it through android/repack.sh.
  patch   OLD.apk index.html OUT.apk OLDNAME OLDCODE NEWNAME NEWCODE   (new assets + version; META-INF dropped; stored files 4-byte aligned)
  realign IN.apk OUT.apk                                              (jarsigner rewrites the zip: put the alignment back)
  sign    IN.apk OUT.apk KEYSTORE.p12                                 (APK Signature Scheme v2, RSA PKCS#1 v1.5 + SHA-256)
  verify  APK [index.html NAME CODE]                                  (v2 signature, signer, and optionally the asset, version name and code)"""
import sys, struct, hashlib, zipfile
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography import x509

def copy_zip(src, out, edit=None, skip=lambda n: False):
    zo = zipfile.ZipFile(out, 'w')
    for zi in src.infolist():
        if skip(zi.filename): continue
        data = edit(zi.filename, src.read(zi.filename)) if edit else src.read(zi.filename)
        ni = zipfile.ZipInfo(zi.filename, zi.date_time); ni.compress_type = zi.compress_type; ni.external_attr = zi.external_attr; ni.create_system = zi.create_system
        if ni.compress_type == zipfile.ZIP_STORED: ni.extra = b'\x00' * ((-(zo.fp.tell() + 30 + len(ni.filename.encode()))) % 4)      # the data of a stored file starts on a 4 byte boundary (Android 11+ needs it for resources.arsc)
        if ni.compress_type == zipfile.ZIP_DEFLATED: zo.writestr(ni, data, compresslevel=9)
        else: zo.writestr(ni, data)
    zo.close()

def patch(old, html, out, oname, ocode, nname, ncode):
    new_html = open(html, 'rb').read(); u16 = lambda s: s.encode('utf-16-le'); code = lambda n: b'\x08\x00\x00\x10' + struct.pack('<I', int(n))
    def edit(name, data):
        if name == 'assets/index.html': return new_html
        if name != 'AndroidManifest.xml': return data
        assert data.count(u16(oname)) + data.count(oname.encode()) == 1, 'the version name must appear once in the manifest'; assert data.count(code(ocode)) == 1, 'the version code must appear once in the manifest'
        assert len(oname) == len(nname), 'the new version name must have the same length (the binary manifest keeps its size)'
        return data.replace(u16(oname), u16(nname)).replace(oname.encode(), nname.encode()).replace(code(ocode), code(ncode))
    copy_zip(zipfile.ZipFile(old), out, edit, lambda n: n.startswith('META-INF/')); print('patched', out)

P32 = lambda n: struct.pack('<I', n); P64 = lambda n: struct.pack('<Q', n); LP = lambda b: P32(len(b)) + b
MAGIC = b'APK Sig Block 42'; V2_ID = 0x7109871a; ALGO = 0x0103; CH = 1 << 20
def split(data):
    e = data.rfind(b'PK\x05\x06'); assert len(data) - e == 22, 'EOCD with a comment is not handled'
    cd_size, cd_off = struct.unpack('<II', data[e + 12:e + 20]); return e, cd_size, cd_off
def digest(s1, s2, s3):
    ds = []
    for sec in (s1, s2, s3):
        for i in range(0, len(sec), CH): c = sec[i:i + CH]; ds.append(hashlib.sha256(b'\xa5' + P32(len(c)) + c).digest())
    return hashlib.sha256(b'\x5a' + P32(len(ds)) + b''.join(ds)).digest()
def sign(ks, inp, out):
    key, cert, _ = pkcs12.load_key_and_certificates(open(ks, 'rb').read(), b'android'); data = open(inp, 'rb').read(); e, cd_size, cd_off = split(data)
    assert data[cd_off - 16:cd_off] != MAGIC, 'already has a signing block'
    d = digest(data[:cd_off], data[cd_off:e], data[e:])
    cert_der = cert.public_bytes(serialization.Encoding.DER); pub = cert.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    signed = LP(LP(P32(ALGO) + LP(d))) + LP(LP(cert_der)) + LP(b'')                 # digests, certificates, additional attributes
    sig = key.sign(signed, padding.PKCS1v15(), hashes.SHA256())
    signer = LP(signed) + LP(LP(P32(ALGO) + LP(sig))) + LP(pub); value = LP(LP(signer))
    pair = P64(4 + len(value)) + P32(V2_ID) + value; size = len(pair) + 8 + 16
    block = P64(size) + pair + P64(size) + MAGIC
    eocd = data[e:e + 16] + P32(cd_off + len(block)) + data[e + 20:]
    open(out, 'wb').write(data[:cd_off] + block + data[cd_off:e] + eocd); print('v2 signed', out, len(block), 'byte block')
def verify(path):
    data = open(path, 'rb').read(); e, cd_size, cd_off = split(data); assert data[cd_off - 16:cd_off] == MAGIC, 'no signing block'
    size2 = struct.unpack('<Q', data[cd_off - 24:cd_off - 16])[0]; start = cd_off - size2 - 8; assert struct.unpack('<Q', data[start:start + 8])[0] == size2, 'block sizes differ'
    pos = start + 8; end = cd_off - 24; v2 = None
    while pos < end:
        ln = struct.unpack('<Q', data[pos:pos + 8])[0]; pid = struct.unpack('<I', data[pos + 8:pos + 12])[0]
        if pid == V2_ID: v2 = data[pos + 12:pos + 8 + ln]
        pos += 8 + ln
    assert v2, 'no v2 block'; rd = lambda b, o: (struct.unpack('<I', b[o:o + 4])[0], o + 4)
    n, o = rd(v2, 0); n, o = rd(v2, o); sl, o = rd(v2, o); signed = v2[o:o + sl]; o += sl; ssl, o = rd(v2, o); sigs = v2[o:o + ssl]; o += ssl; pl, o = rd(v2, o); pub = v2[o:o + pl]
    dl, p = rd(signed, 0); dg = signed[p:p + dl]; p += dl; cl, p = rd(signed, p); cs = signed[p:p + cl]
    _, q = rd(dg, 0); algo = struct.unpack('<I', dg[q:q + 4])[0]; dlen = struct.unpack('<I', dg[q + 4:q + 8])[0]; want = dg[q + 8:q + 8 + dlen]
    certlen = struct.unpack('<I', cs[:4])[0]; cert = x509.load_der_x509_certificate(cs[4:4 + certlen])
    e0 = data[e:e + 16] + P32(start) + data[e + 20:]; got = digest(data[:start], data[cd_off:e], e0)
    _, q = rd(sigs, 0); salgo = struct.unpack('<I', sigs[q:q + 4])[0]; sl2 = struct.unpack('<I', sigs[q + 4:q + 8])[0]; sig = sigs[q + 8:q + 8 + sl2]
    cert.public_key().verify(sig, signed, padding.PKCS1v15(), hashes.SHA256())          # raises if the signature is wrong
    assert pub == cert.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    print('v2 OK: algo %#x, digest %s, signature valid, signer SHA-256 %s' % (algo, 'matches' if got == want else 'DIFFERS', hashlib.sha256(cs[4:4 + certlen]).hexdigest())); assert got == want

def check(path, html=None, name=None, code=None):
    verify(path); z = zipfile.ZipFile(path); d = open(path, 'rb').read(); assert z.testzip() is None
    for i in z.infolist():
        if i.compress_type == 0: nl, el = struct.unpack('<HH', d[i.header_offset + 26:i.header_offset + 30]); assert (i.header_offset + 30 + nl + el) % 4 == 0, 'not aligned: ' + i.filename
    assert any(n.startswith('META-INF/') and n.endswith('.RSA') for n in z.namelist()), 'no v1 signature'
    if html: assert z.read('assets/index.html') == open(html, 'rb').read(), 'asset differs from index.html'
    if name:
        m = z.read('AndroidManifest.xml'); assert name.encode('utf-16-le') in m and (b'\x08\x00\x00\x10' + struct.pack('<I', int(code))) in m, 'manifest version differs'
    print('APK OK:', path, '(v1 + v2, aligned, asset and version checked)' if html else '')

if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'patch': patch(*a)
    elif c == 'realign': copy_zip(zipfile.ZipFile(a[0]), a[1])
    elif c == 'sign': sign(a[2], a[0], a[1])
    elif c == 'verify': check(*a)
