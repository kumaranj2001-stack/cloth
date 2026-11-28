import QRCode from 'qrcode';
import { ApparelVariant } from '../../entities/apparel/model/types';
import { StoreProfile } from '../../entities/store/model/types';

/**
 * 203-DPI Thermal Hang-Tag Canvas Renderer (TSC / Zebra / Citizen compatible)
 * 
 * Standard Resolution: 203 DPI = 8 dots per millimeter
 * - Compact 50mm x 25mm: 400 x 200 pixels
 * - Extended 50mm x 38mm: 400 x 304 pixels
 */

export async function renderCompactTagCanvas(
  canvas: HTMLCanvasElement,
  variant: ApparelVariant,
  store: StoreProfile
): Promise<void> {
  const width = 400; // 50mm * 8 dots/mm
  const height = 200; // 25mm * 8 dots/mm

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Border guide
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // 18mm x 18mm QR Code = 144 x 144 dots (Level L Error Correction for crisp low-density scan)
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, variant.qrCodeIdentifier, {
    errorCorrectionLevel: 'L',
    width: 136,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });

  ctx.drawImage(qrCanvas, 10, 28, 136, 136);

  // Store Header
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(store.tradingName.toUpperCase().slice(0, 26), 12, 22);

  // Right column text (Starts at x = 155)
  const startX = 155;

  // Product Name
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(variant.styleName.slice(0, 22), startX, 48);

  // SKU & HSN
  ctx.font = '12px monospace';
  ctx.fillText(`SKU: ${variant.sku}`, startX, 70);
  ctx.fillText(`HSN: ${variant.hsnCode} | BRAND: ${variant.brand.slice(0, 10)}`, startX, 90);

  // Size & Color
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`SIZE: ${variant.size}   |   ${variant.color}`, startX, 114);

  // Divider
  ctx.beginPath();
  ctx.moveTo(startX, 126);
  ctx.lineTo(width - 12, 126);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Bold Tax-Inclusive MRP
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('MRP (Incl. of all taxes):', startX, 144);
  ctx.font = 'black 24px monospace';
  ctx.fillText(`₹${variant.mrp.toLocaleString('en-IN')}`, startX, 172);
}

export async function renderExtendedTagCanvas(
  canvas: HTMLCanvasElement,
  variant: ApparelVariant,
  store: StoreProfile,
  fabricComposition: string = '100% Premium Cotton',
  batchNumber: string = 'B-2026-01'
): Promise<void> {
  const width = 400; // 50mm * 8 dots/mm
  const height = 304; // 38mm * 8 dots/mm

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Store Header Bar
  ctx.fillStyle = '#000000';
  ctx.fillRect(6, 6, width - 12, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(store.tradingName.toUpperCase().slice(0, 32), 14, 24);

  // 22mm x 22mm QR Code = 176 x 176 dots
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, variant.qrCodeIdentifier, {
    errorCorrectionLevel: 'L',
    width: 160,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });

  ctx.drawImage(qrCanvas, 10, 42, 160, 160);

  // Text details column (Starts at x = 180)
  const startX = 180;
  ctx.fillStyle = '#000000';

  // Brand & Style
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(variant.styleName.slice(0, 20), startX, 58);
  ctx.font = '12px sans-serif';
  ctx.fillText(`Brand: ${variant.brand}`, startX, 78);

  // Fit & Fabric
  ctx.fillText(`Fit: ${variant.fit} Profile`, startX, 98);
  ctx.fillText(`Fabric: ${fabricComposition.slice(0, 20)}`, startX, 118);

  // Size & Color
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`SIZE: ${variant.size}  |  ${variant.color}`, startX, 142);

  // SKU & Batch
  ctx.font = '11px monospace';
  ctx.fillText(`SKU: ${variant.sku}`, startX, 164);
  ctx.fillText(`HSN: ${variant.hsnCode}  BATCH: ${batchNumber}`, startX, 182);

  // Bottom Pricing Banner
  ctx.beginPath();
  ctx.moveTo(10, 212);
  ctx.lineTo(width - 10, 212);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pricing: Original MRP vs Active Store Selling Price
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Original MRP:', 20, 238);
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`₹${variant.mrp.toLocaleString('en-IN')}`, 20, 260);

  // If discounted, strike through MRP and show bold active selling price
  if (variant.baseSellingPrice < variant.mrp) {
    ctx.strokeStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(18, 255);
    ctx.lineTo(95, 255);
    ctx.stroke();
  }

  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Store Offer Price (Incl. GST):', 180, 238);
  ctx.font = 'black 24px monospace';
  ctx.fillText(`₹${variant.baseSellingPrice.toLocaleString('en-IN')}`, 180, 266);

  // Footer micro-text
  ctx.font = '9px sans-serif';
  ctx.fillText(`Manufactured/Marketed by ${store.tradingName} | Customer Care: ${store.phone}`, 20, 292);
}
