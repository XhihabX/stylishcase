import React from 'react';
import QRCode from 'qrcode';
import { formatCurrency } from "@/lib/utils";
import { formatVariantLabel } from "@/lib/utils/variantUtils";

// ISO/IEC 15417 Code 128B encoding table (values 0..106)
const CODE128_PATTERNS: string[] = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112"
];

function Code128BarcodeSvg({ value }: { value: string }) {
  const clean = (value || "STYLISHCASE").replace(/[^\x20-\x7E]/g, "").slice(0, 32) || "STYLISHCASE";
  const codes: number[] = [104]; // Start Code B
  let checksum = 104;
  for (let i = 0; i < clean.length; i++) {
    const c = clean.charCodeAt(i) - 32;
    codes.push(c);
    checksum += c * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 10; // Quiet zone
  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code] || CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i++) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) bars.push({ x: cursor, w });
      cursor += w;
    }
  }
  const totalWidth = cursor + 10;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} 36`}
      width="100%"
      height="22"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Barcode ${clean}`}
      style={{ display: "block", background: "#fff" }}
    >
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={36} fill="#000" />
      ))}
    </svg>
  );
}

function ScannableQrSvg({ value }: { value: string }) {
  const payload = value || "https://stylishcasebd.com";
  let size = 21;
  const cells: Array<{ x: number; y: number }> = [];
  try {
    const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
    size = qr.modules.size;
    const data = qr.modules.data;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (data[r * size + c]) {
          cells.push({ x: c, y: r });
        }
      }
    }
  } catch {
    // Fallback minimal frame if QR payload invalid
    size = 21;
  }

  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      width="42"
      height="42"
      role="img"
      aria-label={`QR Code ${payload}`}
      style={{ display: "block", background: "#fff" }}
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="#fff" />
      {cells.map((p, idx) => (
        <rect key={idx} x={p.x} y={p.y} width={1} height={1} fill="#000" />
      ))}
    </svg>
  );
}

export const SteadfastLabel = ({ printableLabelOrder }: { printableLabelOrder: any }) => {
  if (!printableLabelOrder) return null;

  const trackingCode = (printableLabelOrder.shipment as any)?.tracking_code || (printableLabelOrder.shipment as any)?.tracking_number || printableLabelOrder.order_number;
  const sfId = (printableLabelOrder.shipment as any)?.consignment_id || trackingCode;
  const addrObj = (printableLabelOrder.shipping_address || {}) as any;
  const addrLine = String(addrObj?.line || addrObj?.address_line1 || addrObj?.address || "").trim();
  const addrCity = String(addrObj?.city || addrObj?.district || "").trim();
  const isInternalZone = ["inside dhaka", "outside dhaka", "inside_dhaka", "outside_dhaka"].includes(addrCity.toLowerCase());
  const address = addrLine
    ? (!isInternalZone && addrCity && !addrLine.toLowerCase().includes(addrCity.toLowerCase()) ? `${addrLine}, ${addrCity}` : addrLine)
    : (addrCity && !isInternalZone ? addrCity : "Dhaka, Bangladesh");
  const name = printableLabelOrder.customer?.name || printableLabelOrder.guest_name || "Valued Customer";
  const phone = printableLabelOrder.customer?.phone || printableLabelOrder.guest_phone || addrObj?.phone || "N/A";
  const itemsSummary = Array.isArray(printableLabelOrder.items) && printableLabelOrder.items.length > 0
    ? printableLabelOrder.items
        .map((it: any) => {
          const vLabel = formatVariantLabel(it?.variant, "");
          const title = it?.name_snapshot || it?.variant?.product?.name || "Item";
          return `${title}${vLabel ? ` (${vLabel})` : ""} ×${it?.quantity || 1}`;
        })
        .join(" | ")
    : "";
  
  // Format the date properly like: 29/09/26 05:29pm
  const date = new Date();
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedDate = `${day}/${month}/${year} ${hours.toString().padStart(2, '0')}:${minutes}${ampm}`;

  return (
    <>
      <style>{`
        .sf-label-box {
            background: #fff;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            box-shadow: 0 2px 12px rgba(0,0,0,.15);
            border: 1px solid #d1d5db;
            border-radius: 4px;
            width: 2.9in;
            height: 2.9in;
            color: #111;
            font-family: Arial, Helvetica, sans-serif;
            margin: 0 auto;
            padding: 6px;
            box-sizing: border-box;
        }
        .sf-label-box p, .sf-label-box span, .sf-label-box div { margin: 0; padding: 0; box-sizing: border-box; }

        .lbl-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 2px 4px 4px;
            background: #fff;
            border-bottom: 1.5px solid #111;
            flex-shrink: 0;
        }
        .lbl-merchant { text-align: right; color: #111; line-height: 1.15; min-width: 0; }
        .lbl-merchant .m-name {
            font-size: 13px;
            font-weight: 800;
            display: block;
            max-width: 180px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .lbl-merchant .m-id { font-size: 8.5px; color: #4b5563; font-weight: 600; }

        .lbl-barcode {
            background: #f9fafb;
            border-bottom: 1px solid #e5e7eb;
            text-align: center;
            padding: 3px 6px 2px;
            flex-shrink: 0;
        }
        .lbl-barcode-id {
            font-size: 9.5px;
            letter-spacing: 2px;
            color: #111827;
            margin-top: 1px;
            font-weight: 800;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .lbl-mid {
            display: flex;
            align-items: stretch;
            flex-shrink: 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .lbl-qr {
            padding: 3px 5px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-right: 1px solid #e5e7eb;
            background: #f9fafb;
            flex-shrink: 0;
        }
        .lbl-meta {
            flex: 1;
            min-width: 0;
            padding: 3px 6px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 1.5px;
        }
        .lbl-meta-row {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 4px;
            line-height: 1.25;
        }
        .lbl-meta-row .k {
            color: #64748b;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 7.5px;
            letter-spacing: 0.25px;
            flex-shrink: 0;
        }
        .lbl-meta-row .v {
            font-weight: 800;
            color: #111;
            font-size: 9px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            text-align: right;
        }

        .lbl-customer {
            flex: 1;
            min-height: 0;
            overflow: hidden;
            padding: 3px 5px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 1.5px;
            border-bottom: 1px solid #e5e7eb;
        }
        .lbl-customer .c-row {
            display: flex;
            align-items: flex-start;
            gap: 4px;
            line-height: 1.22;
            min-width: 0;
        }
        .lbl-customer .c-row .ck {
            font-size: 7.5px;
            font-weight: 700;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.25px;
            flex-shrink: 0;
            width: 40px;
            padding-top: 1px;
        }
        .lbl-customer .c-row .cv {
            flex: 1;
            min-width: 0;
            font-size: 9px;
            font-weight: 700;
            color: #111;
            word-break: break-word;
            display: -webkit-box;
            -webkit-line-clamp: 1;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        .lbl-customer .c-row--addr .cv {
            -webkit-line-clamp: 2;
        }
        .lbl-customer .c-row--item .cv {
            font-size: 8.5px;
            font-weight: 700;
            color: #0f172a;
        }
        .lbl-customer .c-row--note .cv {
            font-size: 8px;
            font-weight: 600;
            font-style: italic;
            color: #374151;
        }

        .lbl-cod {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 3px 7px;
            background: #fff;
            border: 1.5px solid #111;
            margin: 3px 4px 2px;
            flex-shrink: 0;
        }
        .lbl-cod .cod-label {
            font-size: 8.5px;
            font-weight: 800;
            color: #374151;
            letter-spacing: 0.4px;
            text-transform: uppercase;
        }
        .lbl-cod .cod-value { font-size: 13.5px; font-weight: 900; color: #111; }

        .lbl-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 2px 4px 0;
            background: #fff;
            border-top: 1px solid #d1d5db;
            flex-shrink: 0;
        }
        .lbl-time { font-size: 7.5px; color: #6b7280; white-space: nowrap; }
        .lbl-powered { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }
        .lbl-powered__logo { display: block; width: auto; height: 10px; }
        .lbl-powered__logo path { fill: #000; }
        .lbl-powered p { font-size: 7px; color: #6b7280; margin:0; }

        @media print {
            body * { visibility: hidden; }
            #printable-area, #printable-area * { visibility: visible; }
            #printable-area {
                position: absolute;
                left: 0;
                top: 0;
            }
            .sf-label-box {
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
            }
            @page { size: 2.9in 2.9in; margin: 0; }
        }
      `}</style>
      <div id="printable-area" className="sf-label-box lbl-with-note">
        <div className="lbl-header">
            <div style={{ width: '24px', height: '24px', backgroundColor: '#0E3A2F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                    <line x1="12" y1="18" x2="12.01" y2="18"></line>
                </svg>
            </div>
            
            <div className="lbl-merchant">
                <span className="m-name">Stylish Case BD</span>
                <span className="m-id">Steadfast Dispatch</span>
            </div>
        </div>

        <div className="lbl-barcode">
            <Code128BarcodeSvg value={String(trackingCode)} />
            <div className="lbl-barcode-id">{trackingCode}</div>
        </div>

        <div className="lbl-mid">
            <div className="lbl-qr">
                <ScannableQrSvg value={`https://steadfast.com.bd/t/${trackingCode}`} />
            </div>
            <div className="lbl-meta">
                <div className="lbl-meta-row">
                    <span className="k">Invoice</span>
                    <span className="v">{printableLabelOrder.order_number}</span>
                </div>
                <div className="lbl-meta-row">
                    <span className="k">SF-ID</span>
                    <span className="v">{sfId}</span>
                </div>
                <div className="lbl-meta-row">
                    <span className="k">Delivery</span>
                    <span className="v">Home · COD</span>
                </div>
            </div>
        </div>

        <div className="lbl-customer has-note">
            <div className="c-row">
                <span className="ck">Name</span>
                <span className="cv">{name}</span>
            </div>
            <div className="c-row">
                <span className="ck">Phone</span>
                <span className="cv">{phone}</span>
            </div>
            <div className="c-row c-row--addr">
                <span className="ck">Addr</span>
                <span className="cv">{address}</span>
            </div>
            {itemsSummary && (
            <div className="c-row c-row--item">
                <span className="ck">Items</span>
                <span className="cv">{itemsSummary}</span>
            </div>
            )}
            <div className="c-row c-row--note">
                <span className="ck">Note</span>
                <span className="cv">{printableLabelOrder.notes || "Call before arrival"}</span>
            </div>
        </div>

        <div className="lbl-cod">
            <span className="cod-label">Cash on Delivery</span>
            <span className="cod-value">{formatCurrency(printableLabelOrder.grand_total)}</span>
        </div>

        <div className="lbl-footer">
            <span className="lbl-time">Printed: {formattedDate}</span>
            <div className="lbl-powered">
                <svg viewBox="303 831 1394 338" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Steadfast Courier" className="lbl-powered__logo"><path className="sf-logo__ink" d="M640.36,856.8v170.38c0,4.02-5.75,4.71-6.69.8-9.97-41.71-30.1-79.47-57.65-110.5-1.2-1.35-1.15-3.38.12-4.66l58.42-58.42c2.14-2.14,5.8-.62,5.8,2.4Z"></path><path className="sf-logo__ink" d="M617.45,837.29l-58.43,58.42c-1.27,1.27-3.31,1.32-4.66.12-31.03-27.55-68.79-47.69-110.5-57.65-3.91-.93-3.23-6.69.8-6.69h170.39c3.03,0,4.54,3.66,2.4,5.8Z"></path><path className="sf-logo__kite" d="M537.08,917.65l-147.3,147.3c-2.14,2.14-5.8.62-5.8-2.4v-203.78c0-1.89,1.55-3.44,3.44-3.41,57.22.83,109.43,22.32,149.52,57.34,1.48,1.29,1.54,3.58.15,4.96Z"></path><path className="sf-logo__kite" d="M613.1,1087.86h-203.8c-3.03,0-4.54-3.66-2.4-5.8l147.3-147.3c1.39-1.39,3.67-1.33,4.96.15,35.02,40.09,56.52,92.29,57.35,149.52.03,1.89-1.52,3.44-3.41,3.44Z"></path><path className="sf-logo__kite" d="M383.97,1091.26v73.85c0,3.03-3.66,4.54-5.8,2.4l-28.36-28.36-45.49-45.49c-2.14-2.14-.62-5.8,2.4-5.8h73.85c1.88,0,3.4,1.52,3.4,3.4Z"></path><path className="sf-logo__ink" d="M1292.29,1026.58c0,40.61-21.2,60.79-63.34,60.53-41.89-.77-62.83-23.5-62.83-68.45s17.88-69.47,53.9-70.75c13,0,23.72,4.1,31.94,12.42,2.44,2.47,6.63.77,6.63-2.7v-41.37c0-2.14,1.73-3.87,3.87-3.87h9.06c11.48,0,20.78,9.3,20.78,20.78v93.39ZM1201.1,1017.13c-.26,27.33,8.94,41.12,28.35,41.12s29.12-13.79,29.12-41.12c-.77-26.05-10.22-38.82-28.61-38.82s-27.84,12.77-28.86,38.82Z"></path><path className="sf-logo__ink" d="M818.26,1041.68c0,33.2-26.02,45.44-61.8,45.44-18.9,0-33.2-4.08-42.39-11.98-9.3-7-14.37-17.33-15.21-30.89-.14-2.23,1.66-4.12,3.9-4.12h27.29c1.84,0,3.47,1.3,3.77,3.12,2.05,12.42,12.36,16.81,27.76,16.81,14.3,0,21.43-4.08,21.43-12.75,0-6.92-11.72-12.55-34.95-16.63-29.89-5.37-45.23-18.64-45.49-39.86,0-29.12,22.98-42.91,53.9-43.42,16.37,0,29.58,3.46,39.55,10.27.62.36,1.24.77,1.81,1.24,8.91,7.06,14.14,16.6,15.71,28.57.3,2.32-1.54,4.37-3.88,4.37h-26.94c-1.89,0-3.56-1.32-3.88-3.18-.67-4.02-2.19-7.19-4.51-9.62-.16-.15-.26-.31-.41-.36-3.51-2.89-9.19-4.44-16.94-4.44-13.27,0-19.93,3.56-19.93,10.48s8.67,12.24,26.33,15.54c22.98,4.59,38.05,10.48,45.44,17.4,6.4,6.61,9.45,14.82,9.45,24.01Z"></path><path className="sf-logo__ink" d="M1626.9,1041.68c0,33.2-26.02,45.44-61.8,45.44-18.9,0-33.2-4.08-42.39-11.98-9.3-7-14.37-17.33-15.21-30.89-.14-2.23,1.66-4.12,3.9-4.12h27.29c1.84,0,3.47,1.3,3.77,3.12,2.05,12.42,12.36,16.81,27.76,16.81,14.3,0,21.43-4.08,21.43-12.75,0-6.92-11.72-12.55-34.95-16.63-29.89-5.37-45.23-18.64-45.49-39.86,0-29.12,22.98-42.91,53.9-43.42,16.37,0,29.58,3.46,39.55,10.27.62.36,1.24.77,1.81,1.24,8.91,7.06,14.14,16.6,15.71,28.57.3,2.32-1.54,4.37-3.88,4.37h-26.94c-1.89,0-3.56-1.32-3.88-3.18-.67-4.02-2.19-7.19-4.51-9.62-.16-.15-.26-.31-.41-.36-3.51-2.89-9.19-4.44-16.94-4.44-13.27,0-19.93,3.56-19.93,10.48s8.67,12.24,26.33,15.54c22.98,4.59,38.05,10.48,45.44,17.4,6.4,6.61,9.45,14.82,9.45,24.01Z"></path><path className="sf-logo__ink" d="M1071.9,984.41h-26.5c-2.56,0-4.39-2.43-3.76-4.91,5.52-21.72,22.8-32.38,51.85-32.38,37.29,0,56.19,12.26,56.96,37.29v45.98c0,37.29-22.48,53.89-59,56.45-32.44,2.55-54.91-12.52-54.91-42.4.77-32.44,24.26-41.12,58.49-44.45,14.56-1.78,21.97-6.13,21.97-13.53-.77-7.66-7.92-11.5-21.97-11.5-10.67,0-17.1,2.42-19.66,7.44-.65,1.28-2.04,2.01-3.47,2.01ZM1117.5,1028.85v-6.87c0-2.7-2.68-4.54-5.22-3.61-6.64,2.44-14.01-4.52,21.86-6.13-13.54,2.56-20.44-8.94-20.44-18.9-.77-10.73-6.38-15.84-17.11-15.84-18.9,0-30.39-11.24-30.39-30.39Z"></path><path className="sf-logo__ink" d="M985.5,1049.83h26.5c2.56,0,4.39,2.43,3.76,4.91-5.52,21.72-22.8,32.38-51.85,32.38-37.29,0-56.19-12.26-56.96-37.29v-45.98c0-37.29,22.48-53.89,59-56.45,32.44-2.55,54.91,12.52,54.91,42.4-.77,32.44-24.26,41.12-58.49,44.45-14.56,1.78-21.97,6.13-21.97,13.53.77,7.66,7.92,11.5,21.97,11.5,10.67,0,17.1-2.42,19.66-7.44.65-1.28,2.04-2.01,3.47-2.01ZM939.9,1005.38v6.87c0,2.7,2.68,4.54,5.22,3.61,6.64-2.44,14.01-4.52,21.86-6.13,13.54-2.56,20.44-8.94,20.44-18.9-.77-10.73-6.38-15.84-17.11-15.84-18.9,0-30.39,11.24-30.39,30.39Z"></path><path className="sf-logo__ink" d="M1435.03,947.11c-29.03,0-46.29,10.68-51.85,32.42-.63,2.48,1.2,4.91,3.76,4.91h26.49c1.44,0,2.83-.73,3.48-2.01,2.57-5.03,9.02-7.44,19.66-7.44,14.04,0,21.22,3.82,22,11.46,0,7.44-7.44,11.77-22,13.53-34.23,3.36-57.72,12.03-58.5,44.45,0,29.89,22.51,44.97,54.94,42.39,36.5-2.53,59.02-19.16,59.02-56.43v-45.95c-.77-25.04-19.67-37.33-57-37.33ZM1459.03,1028.85c0,19.16-11.46,30.41-30.36,30.41-10.74,0-16.37-5.11-17.14-15.85,0-9.96,6.92-16.32,20.45-18.9,7.84-1.59,15.21-3.68,21.84-6.11,2.53-.93,5.22.91,5.22,3.61v6.84Z"></path><path className="sf-logo__ink" d="M1357.24,941.51h5.11c2.14,0,3.87-1.73,3.87-3.87v-20.79c0-1.99-1.5-3.66-3.48-3.87-4.06-.43-8.32-.59-12.88-.59-25.3,0-40.38,10.22-39.09,36.04v134.81c0,2.14,1.73,3.87,3.87,3.87h5.22c13.73,0,24.84-11.15,24.78-24.88l-.27-71.09c0-2.14,1.73-3.89,3.87-3.89h0c9.6,0,17.39-7.78,17.39-17.39v-5.77c0-2.14-1.73-3.87-3.87-3.87h-13.66c-2.13,0-3.86-1.72-3.87-3.86l-.02-4.69c0-.13,0-.27.02-.4.84-6.52,5.17-9.76,12.99-9.76Z"></path><path className="sf-logo__ink" d="M1696.68,1064.43c0-2.14-1.73-3.87-3.87-3.87h-6.61c-6.66,0-9.96-3.1-9.96-8.73v-73.16l.73-.93h2.31c9.6,0,17.39-7.78,17.39-17.39v-5.78c0-2.14-1.73-3.87-3.87-3.87h-12.68c-2.14,0-3.87-1.73-3.87-3.87v-13.66c0-11.48-9.3-20.78-20.78-20.78h-9.32c-2.14,0-3.87,1.73-3.87,3.87v129.78c0,32.32,18.33,39.29,28.24,40.74h.31c3.56.52,5.94.26,5.94.26l-.05-.05c5.68.13,11.16.01,16.43-.37,2.01-.15,3.56-1.85,3.56-3.87v-18.32Z"></path><path className="sf-logo__ink" d="M888.54,1064.43c0-2.14-1.73-3.87-3.87-3.87h-6.61c-6.66,0-9.96-3.1-9.96-8.73v-73.16l.73-.93h2.31c9.6,0,17.39-7.78,17.39-17.39v-5.78c0-2.14-1.73-3.87-3.87-3.87h-12.68c-2.14,0-3.87-1.73-3.87-3.87v-13.6c0-11.48-9.3-20.78-20.78-20.78h-9.32c-2.14,0-3.87,1.73-3.87,3.87v129.73c0,32.32,18.33,39.29,28.24,40.74h.31c3.56.52,5.94.26,5.94.26l-.05-.05c5.68.13,11.16.01,16.43-.37,2.01-.15,3.56-1.85,3.56-3.87v-18.32Z"></path></svg>
                <p>steadfast.com.bd</p>
            </div>
        </div>
      </div>
    </>
  );
};
