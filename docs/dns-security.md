# DNS hardening checklist

DNS changes are made at the domain registrar or DNS provider, not in this repo.
Replace `mftlhn.my.id` with the apex domain if it ever changes.

## 1. SPF

The site only receives mail through Resend; it does not send from the apex
domain. Publish a hard-fail SPF record:

```
Type: TXT
Name: @
Value: v=spf1 -all
```

If you later send mail from `@mftlhn.my.id` through Resend or another provider,
replace the value with that provider's documented SPF include and keep `-all`.

## 2. DMARC

```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=reject; adkim=s; aspf=s; rua=mailto:<your-email>
```

Start with `p=none` for one week if you want reports first, then move to
`p=reject`.

## 3. MX

Pick one:

- Domain does not receive mail: `Type: MX, Name: @, Priority: 0, Value: .`
  (null MX, RFC 7505).
- Domain receives mail through Google Workspace or another provider: add the
  provider's MX records, not the null MX.

Do not publish a null MX and a real mailbox at the same time.

## 4. CAA

Vercel certificates are issued by Let's Encrypt. If you pin CAA, allow the CA
that actually issues your certificate:

```
Type: CAA
Name: @
Flags: 0
Tag: issue
Value: letsencrypt.org
```

Add an `iodef` record if you want reports:

```
Type: CAA
Name: @
Flags: 0
Tag: iodef
Value: mailto:<your-email>
```

## 5. www host

`www.mftlhn.my.id` resolves to Vercel but has no domain configured, so TLS
fails. Choose one:

- In Vercel: Project, Settings, Domains, add `www.mftlhn.my.id` and set it to
  redirect to `mftlhn.my.id`.
- Or delete the `www` DNS record entirely.

## Verification

```bash
nslookup -type=TXT mftlhn.my.id
nslookup -type=TXT _dmarc.mftlhn.my.id
nslookup -type=MX mftlhn.my.id
nslookup -type=CAA mftlhn.my.id
curl -I https://www.mftlhn.my.id
```
