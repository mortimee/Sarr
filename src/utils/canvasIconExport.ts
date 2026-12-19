import { IconCustomization } from '../types';

export function downloadJsonFile(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadTextFile(text: string, fileName: string, mime = 'text/plain'): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function exportCustomizedIconPng(
  svgElement: SVGSVGElement | null,
  customization: IconCustomization,
  primaryColor: string,
  secondaryColor: string,
  appName: string
): boolean {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const drawBadgeAndSave = () => {
    const label = customization.badgeText.trim().slice(0, 5);
    if (label) {
      const badgeRadius = 86;
      let bx = size - badgeRadius - 12;
      let by = size - badgeRadius - 12;
      if (customization.badgePosition === 'top-right') {
        bx = size - badgeRadius - 12;
        by = badgeRadius + 12;
      } else if (customization.badgePosition === 'bottom-left') {
        bx = badgeRadius + 12;
        by = size - badgeRadius - 12;
      } else if (customization.badgePosition === 'top-left') {
        bx = badgeRadius + 12;
        by = badgeRadius + 12;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = customization.badgeColor;
      ctx.fill();
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${label.length > 3 ? 44 : label.length > 2 ? 54 : 68}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(label.toUpperCase(), bx, by + 3);
      ctx.restore();
    }

    const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'icon';
    const link = document.createElement('a');
    link.download = `${slug}-icon.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  ctx.save();
  // Clip to shape
  if (customization.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 16, 0, Math.PI * 2);
    ctx.clip();
  } else if (customization.shape === 'squircle') {
    drawRoundedRect(ctx, 16, 16, size - 32, size - 32, 132);
    ctx.clip();
  } else {
    drawRoundedRect(ctx, 16, 16, size - 32, size - 32, 80);
    ctx.clip();
  }

  // Apply filter and transform
  ctx.filter = `hue-rotate(${customization.hueRotate}deg) saturate(${customization.saturation}%) brightness(${customization.brightness}%)`;
  ctx.translate(size / 2, size / 2);
  ctx.rotate((customization.rotation * Math.PI) / 180);
  if (customization.flipHorizontal) {
    ctx.scale(-1, 1);
  }
  ctx.translate(-size / 2, -size / 2);

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, primaryColor);
  grad.addColorStop(1, secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (svgElement) {
    const serialized = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const glyphSize = 276;
      ctx.drawImage(
        img,
        (size - glyphSize) / 2,
        (size - glyphSize) / 2,
        glyphSize,
        glyphSize
      );
      URL.revokeObjectURL(url);
      ctx.restore();
      drawBadgeAndSave();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      ctx.restore();
      drawBadgeAndSave();
    };
    img.src = url;
    return true;
  }

  ctx.restore();
  drawBadgeAndSave();
  return true;
}
