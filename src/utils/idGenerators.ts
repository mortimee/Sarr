function randomHex(length: number): string {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function luhnCheckDigit(digits: string): string {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = parseInt(digits[digits.length - 1 - i], 10);
    if (i % 2 === 0) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return String((10 - (sum % 10)) % 10);
}

export function generateAndroidId(): string {
  return randomHex(16);
}

export function generateImei(): string {
  const tacPrefixes = ['35391410', '35678211', '86420905', '35847609'];
  const prefix = tacPrefixes[Math.floor(Math.random() * tacPrefixes.length)];
  let body = prefix;
  while (body.length < 14) {
    body += String(Math.floor(Math.random() * 10));
  }
  return body + luhnCheckDigit(body);
}

export function generateImsi(): string {
  const mccMnc = ['310260', '310410', '23415', '26201', '63902'];
  const prefix = mccMnc[Math.floor(Math.random() * mccMnc.length)];
  let out = prefix;
  while (out.length < 15) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

export function generateMacAddress(): string {
  const firstByte = (Math.floor(Math.random() * 256) & 0xfe) | 0x02;
  const parts = [firstByte.toString(16).padStart(2, '0')];
  for (let i = 0; i < 5; i++) {
    parts.push(randomHex(2));
  }
  return parts.join(':').toUpperCase();
}

export function generateUuidV4(): string {
  const hex = randomHex(32);
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export function runGenerator(
  kind: 'androidId' | 'imei' | 'imsi' | 'wifiMac' | 'bluetoothMac' | 'adId'
): string {
  switch (kind) {
    case 'androidId':
      return generateAndroidId();
    case 'imei':
      return generateImei();
    case 'imsi':
      return generateImsi();
    case 'wifiMac':
    case 'bluetoothMac':
      return generateMacAddress();
    case 'adId':
      return generateUuidV4();
  }
}
