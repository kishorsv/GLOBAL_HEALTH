import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function RealQRCode({ value, size = 164, alt = 'QR Code' }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(String(value), {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#1E293B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.78rem',
          color: '#64748B',
        }}
      >
        Generating QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      style={{ display: 'block', borderRadius: 10 }}
    />
  );
}
