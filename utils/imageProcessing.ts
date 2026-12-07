export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

// Purple Heart Logo SVG
const HEART_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#8b5cf6"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

export const addCaptionAndWatermark = async (
  imageUrl: string,
  caption: string,
  watermarkText: string = "Luvday",
  addFestiveEffects: boolean = false
): Promise<string> => {
  
  // Helper to load image
  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!src.startsWith('data:')) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = src;
    });
  };

  const logoSrc = `data:image/svg+xml;base64,${btoa(HEART_LOGO_SVG)}`;

  try {
    const [img, logoImg] = await Promise.all([
      loadImage(imageUrl),
      loadImage(logoSrc)
    ]);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error("Could not get canvas context");
    }

    canvas.width = img.width;
    canvas.height = img.height;
    const w = canvas.width;
    const h = canvas.height;

    // 1. Draw original image
    ctx.drawImage(img, 0, 0);

    // 2. Draw Festive Confetti if requested
    if (addFestiveEffects) {
      const confettiColors = ['#ec4899', '#8b5cf6', '#eab308', '#06b6d4', '#10b981', '#f97316'];
      const numParticles = Math.min(80, Math.floor((w * h) / 15000));
      for (let i = 0; i < numParticles; i++) {
        // Distribute mostly in top half and sides
        const cx = Math.random() * w;
        const cy = Math.random() * (h * 0.7);
        const color = confettiColors[i % confettiColors.length];
        const size = Math.max(4, Math.floor(w * 0.012));

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((Math.random() * 360 * Math.PI) / 180);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.7 + Math.random() * 0.3;

        if (i % 3 === 0) {
          // Circle confetti
          ctx.beginPath();
          ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (i % 3 === 1) {
          // Ribbon confetti
          ctx.fillRect(-size, -size / 3, size * 2, size / 1.5);
        } else {
          // Sparkle star
          ctx.fillRect(-size / 2, -size / 2, size, size);
        }
        ctx.restore();
      }
    }

    // 3. Setup Fonts and Sizes for Caption
    const fontSize = Math.max(22, Math.floor(w * 0.048)); 
    const lineHeight = fontSize * 1.35;
    const padding = Math.floor(w * 0.035);

    // 4. Calculate Caption Layout (Word Wrap)
    ctx.font = `bold ${fontSize}px "Outfit", sans-serif`;
    const words = caption.split(' ');
    const lines: string[] = [];
    let currentLine = words[0] || '';

    const maxTextWidth = w - (padding * 4);

    for (let i = 1; i < words.length; i++) {
      const testLine = currentLine + " " + words[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxTextWidth) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    // 5. Prepare Watermark Layout
    const wmFontSize = Math.max(14, Math.floor(fontSize * 0.48));
    ctx.font = `600 ${wmFontSize}px "Outfit", sans-serif`;
    
    let part1 = watermarkText;
    let part2 = "";
    
    if (watermarkText.includes("Luvday")) {
      const parts = watermarkText.split("Luvday");
      part1 = parts[0];
      part2 = "Luvday" + (parts[1] || "");
    } else {
      part1 = "";
      part2 = watermarkText;
    }

    const part1Metrics = ctx.measureText(part1);
    const part2Metrics = ctx.measureText(part2);
    
    const logoSize = wmFontSize * 1.2;
    const spacing = wmFontSize * 0.4;
    
    const wmContentWidth = part1Metrics.width + (part1 ? spacing : 0) + logoSize + spacing + part2Metrics.width;
    const wmBoxPadding = wmFontSize * 0.8;
    const wmBoxH = wmFontSize + wmBoxPadding;
    const wmBoxW = wmContentWidth + (wmBoxPadding * 2);

    // 6. Calculate Footer Areas
    const captionBlockHeight = lines.length * lineHeight;
    const bottomSpacing = wmBoxH + padding; 
    const totalOverlayHeight = captionBlockHeight + bottomSpacing + padding;

    // 7. Draw Gradient Background
    const gradient = ctx.createLinearGradient(0, h - totalOverlayHeight - padding, 0, h);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.25, 'rgba(3,0,20,0.65)');
    gradient.addColorStop(0.7, 'rgba(3,0,20,0.88)');
    gradient.addColorStop(1, 'rgba(3,0,20,0.98)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, h - totalOverlayHeight - padding, w, totalOverlayHeight + padding);

    // 8. Draw Caption
    ctx.font = `bold ${fontSize}px "Outfit", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 10;
    ctx.lineWidth = Math.max(3, fontSize * 0.12);
    
    let textY = h - bottomSpacing - captionBlockHeight + (lineHeight / 2) + padding / 2;

    for (let i = 0; i < lines.length; i++) {
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(lines[i], w / 2, textY);
      ctx.fillText(lines[i], w / 2, textY);
      textY += lineHeight;
    }

    // 9. Draw Watermark (Bottom Right)
    ctx.font = `600 ${wmFontSize}px "Outfit", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowBlur = 0;

    const wmRightX = w - padding;
    const wmBottomY = h - padding;
    
    const wmBoxX = wmRightX - wmBoxW;
    const wmBoxY = wmBottomY - wmBoxH;
    
    // Draw Pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    
    ctx.beginPath();
    if (ctx.roundRect) {
       ctx.roundRect(wmBoxX, wmBoxY, wmBoxW, wmBoxH, wmBoxH / 2);
    } else {
       ctx.rect(wmBoxX, wmBoxY, wmBoxW, wmBoxH);
    }
    ctx.fill();
    ctx.stroke();

    const startX = wmBoxX + wmBoxPadding;
    const boxCenterY = wmBoxY + (wmBoxH / 2);
    const textBaselineY = boxCenterY + (wmFontSize * 0.35);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    
    let cursorX = startX;

    if (part1) {
      ctx.fillText(part1, cursorX, textBaselineY);
      cursorX += part1Metrics.width + spacing;
    }

    // Draw Logo
    const logoDrawY = boxCenterY - (logoSize / 2);
    ctx.drawImage(logoImg, cursorX, logoDrawY, logoSize, logoSize);
    cursorX += logoSize + spacing;

    // Draw Part 2
    ctx.fillText(part2, cursorX, textBaselineY);

    return canvas.toDataURL('image/png');

  } catch (error) {
    console.error("Watermark/caption overlay failed, returning original image:", error);
    return imageUrl;
  }
};
