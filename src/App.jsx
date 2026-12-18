import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  addDoc,
  getDocs
} from 'firebase/firestore';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  Edit3,
  Package,
  AlertTriangle,
  XCircle,
  DollarSign,
  Layers,
  History,
  Settings,
  Store,
  LayoutDashboard,
  MessageCircle,
  X,
  Check,
  Upload,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal,
  Lock,
  LogOut,
  Loader2,
  Mail,
  KeyRound,
  Ruler,
  Download,
  FileSpreadsheet,
  QrCode,
  CreditCard,
  Building2,
  Copy,
  Tag,
  TrendingUp,
  ClipboardList,
  CheckCircle2,
  Truck,
  Sparkles,
  Camera,
  Printer,
  PackagePlus,
  Receipt,
  Eye
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE FIREBASE (CONECTADA A TU PROYECTO)
// ============================================================================

const PRODUCTION_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDzsLw07DpBbhrM72GkByzQMu48wfJmeBQ',
  authDomain: 'mi-tienda-playeras.firebaseapp.com',
  projectId: 'mi-tienda-playeras',
  storageBucket: 'mi-tienda-playeras.firebasestorage.app',
  messagingSenderId: '225649790269',
  appId: '1:225649790269:web:6ea2189471328d1c230954'
};

// Identificador corto de tu tienda en Firestore
const PRODUCTION_APP_ID = 'mi-tienda-playeras';

const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : PRODUCTION_FIREBASE_CONFIG;

const isUsingPlaceholderConfig =
  typeof __firebase_config === 'undefined' &&
  (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'PEGA_AQUI_TU_API_KEY');

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : PRODUCTION_APP_ID;

// ============================================================================
// CONSTANTES Y DATOS INICIALES
// ============================================================================

const SIZES = ['CH', 'M', 'G', 'XL'];
const CATEGORIES = ['Oversize', 'Básica', 'Estampada', 'Deportiva'];
const BADGE_OPTIONS = ['', 'Nuevo', 'Oferta', 'Liquidación'];

const PRESET_COLORS = [
  { name: 'Negro', hex: '#171717' },
  { name: 'Blanco', hex: '#F5F5F5' },
  { name: 'Arena', hex: '#D6C7B2' },
  { name: 'Azul Marino', hex: '#1E293B' },
  { name: 'Verde Olivo', hex: '#4B5320' },
  { name: 'Gris Carbón', hex: '#404040' },
  { name: 'Terracota', hex: '#9A4A36' },
  { name: 'Vino', hex: '#5C1A24' }
];

const SIZE_GUIDE_DATA = {
  Oversize: [
    { size: 'CH', chest: '54 cm', length: '71 cm', shoulder: '52 cm' },
    { size: 'M', chest: '57 cm', length: '74 cm', shoulder: '55 cm' },
    { size: 'G', chest: '60 cm', length: '77 cm', shoulder: '58 cm' },
    { size: 'XL', chest: '63 cm', length: '80 cm', shoulder: '61 cm' }
  ],
  Regular: [
    { size: 'CH', chest: '48 cm', length: '68 cm', shoulder: '44 cm' },
    { size: 'M', chest: '51 cm', length: '71 cm', shoulder: '46 cm' },
    { size: 'G', chest: '54 cm', length: '74 cm', shoulder: '49 cm' },
    { size: 'XL', chest: '57 cm', length: '77 cm', shoulder: '52 cm' }
  ]
};

const INITIAL_STORE_CONFIG = {
  storeName: 'NOIR TEES MX',
  storeSlogan: 'Envíos a todo México · Calidad Premium',
  logoUrl: '',
  backgroundImageUrl: '',
  backgroundBlur: 10,
  backgroundOpacity: 25,
  watermarkEnabled: true,
  watermarkOpacity: 35,
  watermarkPosition: 'both', // 'corner' | 'center' | 'both'
  categories: CATEGORIES,
  promoEnabled: true,
  promoTitle: '¡Oferta especial por compra!',
  promoText:
    'Agrega 3 o más playeras (modelos y tallas combinables) al carrito y obtén precio de oferta al instante.',
  promoColor: 'neutral', // 'neutral' | 'red' | 'emerald' | 'amber'
  whatsappNumber: '529931234567',
  wholesaleMinQty: 3,
  shippingCost: 120,
  bankName: 'BBVA México',
  bankHolder: 'NOIR TEES MX',
  bankClabe: '012180015482930145',
  paymentLinkUrl: 'https://link.mercadopago.com.mx/'
};

const PROMO_THEMES = {
  neutral: { label: 'Negro Clásico', bg: 'bg-neutral-950 text-white', icon: 'text-amber-400', link: 'text-neutral-300 hover:text-white' },
  red: { label: 'Rojo Oferta', bg: 'bg-red-600 text-white', icon: 'text-amber-300', link: 'text-red-100 hover:text-white' },
  emerald: { label: 'Verde Temporada', bg: 'bg-emerald-700 text-white', icon: 'text-amber-300', link: 'text-emerald-100 hover:text-white' },
  amber: { label: 'Dorado / Ámbar', bg: 'bg-amber-400 text-neutral-950', icon: 'text-neutral-950', link: 'text-neutral-800 hover:text-neutral-950' }
};

const INITIAL_PRODUCTS = [
  {
    id: 'ply-001',
    code: 'OV-01',
    name: 'Heavyweight Oversize Essential',
    category: 'Oversize',
    price: 420,
    wholesalePrice: 360,
    compareAtPrice: 490,
    cost: 195,
    badge: 'Oferta',
    imageUrl: '',
    variants: [
      { colorName: 'Negro', colorHex: '#171717', imageUrl: '', stock: { CH: 4, M: 2, G: 6, XL: 0 } },
      { colorName: 'Arena', colorHex: '#D6C7B2', imageUrl: '', stock: { CH: 1, M: 5, G: 3, XL: 2 } },
      { colorName: 'Blanco', colorHex: '#F5F5F5', imageUrl: '', stock: { CH: 3, M: 0, G: 4, XL: 1 } }
    ]
  },
  {
    id: 'ply-002',
    code: 'ES-02',
    name: 'Boxy Fit Urban Graphic',
    category: 'Estampada',
    price: 480,
    wholesalePrice: 410,
    compareAtPrice: 0,
    cost: 220,
    badge: 'Nuevo',
    imageUrl: '',
    variants: [
      { colorName: 'Negro', colorHex: '#171717', imageUrl: '', stock: { CH: 2, M: 0, G: 5, XL: 3 } },
      { colorName: 'Verde Olivo', colorHex: '#4B5320', imageUrl: '', stock: { CH: 0, M: 1, G: 2, XL: 0 } }
    ]
  },
  {
    id: 'ply-003',
    code: 'BA-03',
    name: 'Básica Algodón Peinado 220g',
    category: 'Básica',
    price: 290,
    wholesalePrice: 240,
    compareAtPrice: 0,
    cost: 125,
    badge: '',
    imageUrl: '',
    variants: [
      { colorName: 'Blanco', colorHex: '#F5F5F5', imageUrl: '', stock: { CH: 8, M: 10, G: 7, XL: 4 } },
      { colorName: 'Negro', colorHex: '#171717', imageUrl: '', stock: { CH: 6, M: 9, G: 2, XL: 5 } },
      { colorName: 'Azul Marino', colorHex: '#1E293B', imageUrl: '', stock: { CH: 1, M: 4, G: 0, XL: 3 } }
    ]
  },
  {
    id: 'ply-004',
    code: 'DP-04',
    name: 'Dry-Tech Performance Tee',
    category: 'Deportiva',
    price: 390,
    wholesalePrice: 330,
    compareAtPrice: 450,
    cost: 175,
    badge: 'Liquidación',
    imageUrl: '',
    variants: [
      { colorName: 'Azul Marino', colorHex: '#1E293B', imageUrl: '', stock: { CH: 3, M: 6, G: 1, XL: 2 } },
      { colorName: 'Gris Carbón', colorHex: '#404040', imageUrl: '', stock: { CH: 0, M: 2, G: 4, XL: 0 } }
    ]
  },
  {
    id: 'ply-005',
    code: 'OV-05',
    name: 'Acid Wash Street Edition',
    category: 'Oversize',
    price: 520,
    wholesalePrice: 450,
    compareAtPrice: 0,
    cost: 245,
    badge: '',
    imageUrl: '',
    variants: [
      { colorName: 'Gris Carbón', colorHex: '#404040', imageUrl: '', stock: { CH: 0, M: 0, G: 0, XL: 0 } },
      { colorName: 'Arena', colorHex: '#D6C7B2', imageUrl: '', stock: { CH: 0, M: 0, G: 0, XL: 0 } }
    ]
  },
  {
    id: 'ply-006',
    code: 'ES-06',
    name: 'Minimalist Tokyo Print',
    category: 'Estampada',
    price: 450,
    wholesalePrice: 385,
    compareAtPrice: 0,
    cost: 205,
    badge: 'Nuevo',
    imageUrl: '',
    variants: [
      { colorName: 'Blanco', colorHex: '#F5F5F5', imageUrl: '', stock: { CH: 2, M: 5, G: 3, XL: 1 } },
      { colorName: 'Verde Olivo', colorHex: '#4B5320', imageUrl: '', stock: { CH: 4, M: 0, G: 2, XL: 2 } }
    ]
  }
];

// ============================================================================
// UTILIDADES
// ============================================================================

const formatMXN = (amount) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  }).format(amount || 0);

const formatDateTime = (isoString) => {
  try {
    return new Intl.DateTimeFormat('es-MX', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(isoString));
  } catch {
    return isoString || '';
  }
};

const getStoreInitials = (name) => {
  const words = (name || 'TIENDA').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || 'TI').substring(0, 2).toUpperCase();
};

const isLightColor = (hex) => {
  if (!hex) return false;
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
};

const getProductTotalStock = (product) => {
  return (product.variants || []).reduce((total, variant) => {
    const variantSum = SIZES.reduce((sum, sz) => sum + (Number(variant.stock?.[sz]) || 0), 0);
    return total + variantSum;
  }, 0);
};

// Genera código SKU legible por variante (para escáner/etiquetas)
const buildSkuCode = (codeOrId, colorName, size) => {
  const cleanCode = (codeOrId || 'PR')
    .toString()
    .trim()
    .replace(/[^a-zA-Z0-9-_]/g, '')
    .toUpperCase();
  const cleanColor = (colorName || 'COL')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, 3)
    .toUpperCase();
  return `${cleanCode}-${cleanColor}-${size}`;
};

// Comprime imágenes generales (productos, fondos, comprobantes) en formato JPEG ligero
const compressImageFile = (file, maxWidth = 800, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

// Comprime el logo manteniendo transparencia PNG en alta nitidez
const compressLogoFile = (file, maxSize = 512) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el logo.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

// Comprime imágenes de productos y estampa automáticamente la marca de agua del negocio
const compressProductImageWithWatermark = (
  file,
  storeConfig,
  maxWidth = 800,
  quality = 0.78
) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido.'));
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        if (storeConfig?.watermarkEnabled !== false) {
          const w = canvas.width;
          const h = canvas.height;
          const brandName = (storeConfig?.storeName || 'MI TIENDA').trim().toUpperCase();
          const alpha = Math.min(
            0.85,
            Math.max(0.1, Number(storeConfig?.watermarkOpacity ?? 35) / 100)
          );
          const position = storeConfig?.watermarkPosition || 'both';

          // Intenta cargar el logo de la tienda si está configurado
          let logoImg = null;
          if (storeConfig?.logoUrl) {
            try {
              logoImg = await new Promise((res, rej) => {
                const el = new Image();
                el.crossOrigin = 'anonymous';
                el.onload = () => res(el);
                el.onerror = rej;
                el.src = storeConfig.logoUrl;
              });
            } catch {
              logoImg = null;
            }
          }

          // 1) Marca de agua central diagonal (protege la foto contra recortes)
          if (position === 'center' || position === 'both') {
            ctx.save();
            ctx.translate(w / 2, h / 2);
            ctx.rotate((-22 * Math.PI) / 180);
            ctx.globalAlpha = alpha * 0.85;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 10;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const fontSize = Math.max(20, Math.round(w * 0.062));
            ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
            ctx.fillStyle = '#FFFFFF';

            if (logoImg) {
              const maxLogoW = w * 0.28;
              const maxLogoH = h * 0.22;
              const lScale = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height);
              const lw = logoImg.width * lScale;
              const lh = logoImg.height * lScale;
              ctx.drawImage(logoImg, -lw / 2, -lh / 2 - fontSize * 0.65, lw, lh);
              ctx.fillText(brandName, 0, lh / 2 + fontSize * 0.25);
            } else {
              ctx.fillText(brandName, 0, 0);
            }
            ctx.restore();
          }

          // 2) Sello elegante en esquina inferior derecha
          if (position === 'corner' || position === 'both') {
            ctx.save();
            const pad = Math.max(12, Math.round(w * 0.025));
            const fontSize = Math.max(12, Math.round(w * 0.028));
            ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
            const textMetrics = ctx.measureText(brandName);
            const iconH = logoImg ? Math.round(fontSize * 1.5) : 0;
            const iconW = logoImg
              ? Math.min(iconH * 2.2, Math.round((logoImg.width / logoImg.height) * iconH))
              : 0;
            const innerGap = logoImg ? Math.round(fontSize * 0.45) : 0;
            const pillPadX = Math.round(fontSize * 0.75);
            const pillPadY = Math.round(fontSize * 0.45);
            const pillW = pillPadX * 2 + iconW + innerGap + textMetrics.width;
            const pillH = Math.max(fontSize, iconH) + pillPadY * 2;
            const pillX = w - pillW - pad;
            const pillY = h - pillH - pad;

            ctx.globalAlpha = Math.min(0.95, alpha + 0.42);
            ctx.fillStyle = 'rgba(15, 15, 15, 0.58)';
            ctx.beginPath();
            ctx.roundRect(pillX, pillY, pillW, pillH, Math.round(pillH / 2));
            ctx.fill();

            if (logoImg) {
              ctx.drawImage(
                logoImg,
                pillX + pillPadX,
                pillY + (pillH - iconH) / 2,
                iconW,
                iconH
              );
            }

            ctx.fillStyle = '#FFFFFF';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              brandName,
              pillX + pillPadX + iconW + innerGap,
              pillY + pillH / 2 + 1
            );
            ctx.restore();
          }
        }

        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

// Descarga de archivos CSV compatibles con Excel (UTF-8 BOM)
const downloadCSV = (filename, headers, rows) => {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
      '\n'
    );
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Generador de Tarjeta Vertical (1080x1920) lista para Estados de WhatsApp / Instagram Stories
const generateWhatsAppStatusImage = async (product, variant, storeConfig) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Fondo degradado oscuro editorial
  const grad = ctx.createLinearGradient(0, 0, 0, 1920);
  grad.addColorStop(0, '#111111');
  grad.addColorStop(1, '#262626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  // Marco sutil interior
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 984, 1824);

  // Encabezado marca (+ logo si está configurado)
  let titleY = 145;
  if (storeConfig.logoUrl) {
    try {
      const logoImg = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = storeConfig.logoUrl;
      });
      const maxLogoH = 104;
      const maxLogoW = 320;
      const scale = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height);
      const lw = logoImg.width * scale;
      const lh = logoImg.height * scale;
      ctx.drawImage(logoImg, 540 - lw / 2, 64, lw, lh);
      titleY = 200;
    } catch {
      titleY = 145;
    }
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((storeConfig.storeName || 'TIENDA').toUpperCase(), 540, titleY);

  ctx.fillStyle = '#34D399';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('● DISPONIBLE PARA ENVÍO INMEDIATO', 540, titleY + 46);

  // Caja central de imagen
  ctx.fillStyle = '#F5F5F5';
  ctx.beginPath();
  ctx.roundRect(110, 260, 860, 860, 48);
  ctx.fill();

  const imgSrc = variant?.imageUrl || product.imageUrl;
  let drewImage = false;
  if (imgSrc) {
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imgSrc;
      });
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(110, 260, 860, 860, 48);
      ctx.clip();
      const scale = Math.max(860 / img.width, 860 / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, 540 - w / 2, 690 - h / 2, w, h);
      ctx.restore();
      drewImage = true;
    } catch {
      drewImage = false;
    }
  }

  // Si no hay foto, dibujar silueta de playera con el color seleccionado
  if (!drewImage) {
    ctx.save();
    ctx.translate(240, 390);
    ctx.scale(3, 3);
    ctx.fillStyle = variant?.colorHex || '#171717';
    ctx.strokeStyle = isLightColor(variant?.colorHex) ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(62, 32);
    ctx.lineTo(78, 24);
    ctx.bezierCurveTo(86, 33, 114, 33, 122, 24);
    ctx.lineTo(138, 32);
    ctx.lineTo(176, 62);
    ctx.lineTo(156, 92);
    ctx.lineTo(138, 78);
    ctx.lineTo(138, 176);
    ctx.lineTo(62, 176);
    ctx.lineTo(62, 78);
    ctx.lineTo(44, 92);
    ctx.lineTo(24, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Etiqueta de oferta/nuevo si aplica
  if (product.badge) {
    ctx.fillStyle = product.badge === 'Oferta' || product.badge === 'Liquidación' ? '#EF4444' : '#10B981';
    ctx.beginPath();
    ctx.roundRect(145, 295, 240, 66, 33);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(product.badge.toUpperCase(), 265, 338);
  }

  // Nombre y color
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px system-ui, -apple-system, sans-serif';
  ctx.fillText(product.name.slice(0, 32), 540, 1220);

  ctx.fillStyle = '#A3A3A3';
  ctx.font = '600 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${product.category}  •  Color: ${variant?.colorName || ''}`, 540, 1280);

  // Precio y oferta por volumen
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 92px system-ui, -apple-system, sans-serif';
  ctx.fillText(formatMXN(product.price), 540, 1410);

  if (product.wholesalePrice > 0 && product.wholesalePrice < product.price) {
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Oferta (${storeConfig.wholesaleMinQty || 3}+ pzas): ${formatMXN(product.wholesalePrice)} c/u`,
      540,
      1475
    );
  }

  // Tallas disponibles
  const availableSizes = SIZES.filter((sz) => (variant?.stock?.[sz] || 0) > 0);
  ctx.fillStyle = '#D4D4D4';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('TALLAS DISPONIBLES:', 540, 1575);

  const pillWidth = 140;
  const gap = 28;
  const totalWidth = SIZES.length * pillWidth + (SIZES.length - 1) * gap;
  let startX = (1080 - totalWidth) / 2;

  SIZES.forEach((sz) => {
    const isAvail = availableSizes.includes(sz);
    ctx.fillStyle = isAvail ? '#FFFFFF' : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.roundRect(startX, 1605, pillWidth, 78, 18);
    ctx.fill();

    ctx.fillStyle = isAvail ? '#171717' : 'rgba(255,255,255,0.3)';
    ctx.font = '800 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(sz, startX + pillWidth / 2, 1656);
    startX += pillWidth + gap;
  });

  // Pie de página WhatsApp
  ctx.fillStyle = '#34D399';
  ctx.font = '700 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Pide directo por WhatsApp: +${storeConfig.whatsappNumber || ''}`, 540, 1795);

  const link = document.createElement('a');
  link.download = `${product.name.toLowerCase().replace(/\s+/g, '-')}-${(variant?.colorName || 'color').toLowerCase()}-estado.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

// ============================================================================
// COMPONENTE MOCKUP SVG DE PLAYERA
// ============================================================================

const TShirtSVG = ({ color = '#171717', category = 'Básica', className = 'w-40 h-40' }) => {
  const light = isLightColor(color);
  const strokeColor = light ? 'rgba(23,23,23,0.22)' : 'rgba(255,255,255,0.18)';
  const detailColor = light ? 'rgba(23,23,23,0.65)' : 'rgba(255,255,255,0.75)';

  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M62 32 L78 24 C86 33 114 33 122 24 L138 32 L176 62 L156 92 L138 78 L138 176 L62 176 L62 78 L44 92 L24 62 Z"
        fill={color}
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M78 24 C86 37 114 37 122 24"
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M62 78 L52 46" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M138 78 L148 46" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="3 3" />

      {category === 'Estampada' && (
        <g opacity="0.85">
          <rect x="78" y="66" width="44" height="44" rx="4" stroke={detailColor} strokeWidth="2" />
          <circle cx="100" cy="84" r="8" fill={detailColor} />
          <line x1="86" y1="100" x2="114" y2="100" stroke={detailColor} strokeWidth="2.5" />
        </g>
      )}
      {category === 'Deportiva' && (
        <g opacity="0.7">
          <path d="M62 98 L138 98" stroke={detailColor} strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="122" cy="64" r="4" fill={detailColor} />
        </g>
      )}
      {category === 'Oversize' && (
        <rect x="86" y="38" width="28" height="4" rx="2" fill={strokeColor} />
      )}
    </svg>
  );
};

// ============================================================================
// TARJETA DE PRODUCTO (VISTA CLIENTE - SIN STOCK EXACTO)
// ============================================================================

const ProductCard = ({
  product,
  storeConfig,
  onAddToCart,
  onOpenSizeGuide,
  onDownloadStatus,
  cart
}) => {
  const variants = product.variants || [];
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const activeVariant = variants[selectedColorIdx] || variants[0];

  const getFirstAvailableSize = (variant) => {
    if (!variant) return null;
    return SIZES.find((sz) => (variant.stock?.[sz] || 0) > 0) || null;
  };

  const [selectedSize, setSelectedSize] = useState(() => getFirstAvailableSize(activeVariant));

  useEffect(() => {
    if (!activeVariant) {
      setSelectedSize(null);
      return;
    }
    const currentStock = selectedSize ? activeVariant.stock?.[selectedSize] || 0 : 0;
    if (!selectedSize || currentStock <= 0) {
      setSelectedSize(getFirstAvailableSize(activeVariant));
    }
  }, [selectedColorIdx, activeVariant, selectedSize]);

  const totalProductStock = getProductTotalStock(product);
  const isCompletelySoldOut = totalProductStock === 0;
  const selectedStock =
    activeVariant && selectedSize ? activeVariant.stock?.[selectedSize] || 0 : 0;

  const qtyInCart = useMemo(() => {
    if (!activeVariant || !selectedSize) return 0;
    const found = cart.find(
      (i) =>
        i.productId === product.id &&
        i.colorName === activeVariant.colorName &&
        i.size === selectedSize
    );
    return found ? found.quantity : 0;
  }, [cart, product.id, activeVariant, selectedSize]);

  const remainingCanAdd = Math.max(0, selectedStock - qtyInCart);
  const displayImage = activeVariant?.imageUrl || product.imageUrl;
  const hasWholesale =
    Number(product.wholesalePrice) > 0 && Number(product.wholesalePrice) < Number(product.price);
  const hasDiscount =
    Number(product.compareAtPrice) > 0 && Number(product.compareAtPrice) > Number(product.price);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Imagen / Foto por Color / Mockup */}
      <div className="relative aspect-[4/3] bg-neutral-100 flex items-center justify-center p-4 overflow-hidden">
        {displayImage ? (
          <img
            src={displayImage}
            alt={`${product.name} - ${activeVariant?.colorName}`}
            className="w-full h-full object-cover absolute inset-0 transition-opacity duration-300"
          />
        ) : (
          <TShirtSVG
            color={activeVariant?.colorHex || '#171717'}
            category={product.category}
            className="w-40 h-40 drop-shadow-sm transition-transform duration-300 hover:scale-105"
          />
        )}

        {/* Etiquetas superiores */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 backdrop-blur-xs text-neutral-800 border border-neutral-200">
            {product.category}
          </span>
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide text-white shadow-xs ${
                product.badge === 'Oferta' || product.badge === 'Liquidación'
                  ? 'bg-red-600'
                  : 'bg-emerald-600'
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        {/* Botón rápido: Descargar Tarjeta para Estados de WhatsApp */}
        <button
          type="button"
          onClick={() => onDownloadStatus(product, activeVariant)}
          title="Descargar imagen para Estado de WhatsApp"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-xs text-neutral-700 hover:bg-neutral-950 hover:text-white border border-neutral-200 shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Badge Agotado */}
        {isCompletelySoldOut && (
          <div className="absolute inset-0 bg-neutral-950/50 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-red-600 text-white text-xs font-black uppercase tracking-wider shadow-lg">
              Agotado
            </span>
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              {product.code && (
                <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">
                  Cód. {product.code}
                </span>
              )}
              <h3 className="font-bold text-neutral-950 text-base leading-snug">{product.name}</h3>
            </div>
            <div className="text-right shrink-0">
              {hasDiscount && (
                <span className="block text-xs text-neutral-400 line-through leading-none mb-0.5">
                  {formatMXN(product.compareAtPrice)}
                </span>
              )}
              <span className="font-black text-neutral-950 text-base">
                {formatMXN(product.price)}
              </span>
            </div>
          </div>

          {hasWholesale && (
            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
              <Tag className="w-3 h-3" />
              Oferta ({storeConfig.wholesaleMinQty || 3}+ pzas): {formatMXN(product.wholesalePrice)} c/u
            </div>
          )}

          {/* Selector de Colores */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-neutral-500">
                Color: <strong className="text-neutral-900">{activeVariant?.colorName || '—'}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {variants.map((variant, idx) => {
                const isSelected = idx === selectedColorIdx;
                const variantHasStock = SIZES.some((sz) => (variant.stock?.[sz] || 0) > 0);
                return (
                  <button
                    key={`${variant.colorName}-${idx}`}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    title={variant.colorName}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all relative ${
                      isSelected
                        ? 'border-neutral-950 scale-110 shadow-sm'
                        : 'border-neutral-300 hover:scale-105'
                    } ${!variantHasStock ? 'opacity-45' : ''}`}
                    style={{ backgroundColor: variant.colorHex }}
                  >
                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          isLightColor(variant.colorHex) ? 'text-neutral-950' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector de Tallas + Guía de Tallas */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-2">
                <span className="text-neutral-500">Talla:</span>
                <button
                  type="button"
                  onClick={() => onOpenSizeGuide(product.category)}
                  className="text-[11px] font-semibold text-neutral-700 underline hover:text-neutral-950 flex items-center gap-1"
                >
                  <Ruler className="w-3 h-3" />
                  Guía de tallas
                </button>
              </div>
              {selectedSize && selectedStock > 0 ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Disponible
                </span>
              ) : (
                <span className="text-neutral-400 font-medium">Sin disponibilidad</span>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {SIZES.map((size) => {
                const qty = activeVariant?.stock?.[size] || 0;
                const isOut = qty === 0;
                const isActive = selectedSize === size && !isOut;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isOut}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      isOut
                        ? 'bg-neutral-100 text-neutral-400 border-neutral-200 line-through cursor-not-allowed'
                        : isActive
                        ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                        : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-900'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Botón de Acción */}
        <div className="pt-2">
          <button
            type="button"
            disabled={!selectedSize || remainingCanAdd === 0}
            onClick={() =>
              onAddToCart(product, activeVariant.colorName, activeVariant.colorHex, selectedSize)
            }
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all bg-neutral-950 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-4 h-4" />
            {isCompletelySoldOut
              ? 'Agotado'
              : !selectedSize
              ? 'Sin disponibilidad en este color'
              : remainingCanAdd === 0
              ? 'Límite agregado al carrito'
              : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL GUÍA DE TALLAS
// ============================================================================

const SizeGuideModal = ({ isOpen, onClose, category }) => {
  if (!isOpen) return null;
  const isOversize = category === 'Oversize';
  const rows = isOversize ? SIZE_GUIDE_DATA.Oversize : SIZE_GUIDE_DATA.Regular;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-neutral-900" />
            <h3 className="font-bold text-neutral-950 text-sm">
              Guía de Tallas ({isOversize ? 'Corte Oversize' : 'Corte Regular'})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-neutral-600 leading-relaxed">
            Medidas aproximadas en centímetros tomadas sobre una superficie plana (margen ±1.5 cm).
            {isOversize
              ? ' Este modelo tiene caída holgada; elige tu talla habitual para efecto oversize.'
              : ' Corte clásico al cuerpo; si prefieres un ajuste más suelto, elige una talla más.'}
          </p>

          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <table className="w-full text-xs text-center">
              <thead className="bg-neutral-100 text-neutral-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Talla</th>
                  <th className="py-2.5 px-3">Ancho (Pecho)</th>
                  <th className="py-2.5 px-3">Largo</th>
                  <th className="py-2.5 px-3">Hombro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {rows.map((r) => (
                  <tr key={r.size} className="hover:bg-neutral-50">
                    <td className="py-2.5 px-3 font-black text-neutral-950">{r.size}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{r.chest}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{r.length}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{r.shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL PARA ENVIAR COMPROBANTE DE PAGO POR FOLIO (VISTA CLIENTE)
// ============================================================================

const PaymentProofModal = ({ isOpen, onClose, onShowToast }) => {
  const [folio, setFolio] = useState('');
  const [senderName, setSenderName] = useState('');
  const [reference, setReference] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFolio('');
    setSenderName('');
    setReference('');
    setProofImageUrl('');
    setSubmitted(false);
    setError('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      setProofImageUrl(compressed);
      setError('');
    } catch (err) {
      setError(err.message || 'No se pudo procesar la imagen del comprobante.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanFolio = folio.trim().toUpperCase();
    if (!cleanFolio) {
      setError('Ingresa tu número de venta o folio (ej. PED-1234).');
      return;
    }
    if (!proofImageUrl) {
      setError('Sube la foto o captura de pantalla de tu comprobante de pago.');
      return;
    }

    const normalizedFolio = /^\d+$/.test(cleanFolio) ? `PED-${cleanFolio}` : cleanFolio;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'orders'), {
        recordType: 'proof',
        folio: normalizedFolio,
        senderName: senderName.trim(),
        reference: reference.trim(),
        proofImageUrl,
        createdAt: new Date().toISOString()
      });
      setSubmitted(true);
      onShowToast(`Comprobante enviado para ${normalizedFolio}`);
    } catch (err) {
      console.error('Error enviando comprobante:', err);
      setError('No se pudo enviar el comprobante. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-neutral-950 text-sm">Enviar Comprobante de Pago</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-neutral-950 text-base">¡Comprobante recibido!</h4>
              <p className="text-xs text-neutral-600">
                Ya quedó registrado en nuestro sistema para el folio{' '}
                <strong className="font-mono text-neutral-950">
                  {/^\d+$/.test(folio.trim()) ? `PED-${folio.trim()}` : folio.trim().toUpperCase()}
                </strong>
                . Validaremos tu pago muy pronto.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800"
            >
              Volver a la tienda
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
            <p className="text-xs text-neutral-600 leading-relaxed">
              ¿Ya realizaste tu transferencia o depósito? Ingresa tu <strong>folio de venta</strong>{' '}
              y sube la captura para que validemos tu pedido al instante.
            </p>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-600 mb-1">
                Folio o Número de Venta *
              </label>
              <input
                type="text"
                value={folio}
                onChange={(e) => setFolio(e.target.value.toUpperCase())}
                placeholder="Ej. PED-4821"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Tu nombre (opcional)
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ej. Carlos Méndez"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Clave de rastreo / Ref.
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Opcional"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-600">
                Foto o captura del comprobante *
              </label>
              {proofImageUrl ? (
                <div className="relative rounded-xl border border-neutral-200 overflow-hidden bg-neutral-100">
                  <img
                    src={proofImageUrl}
                    alt="Vista previa comprobante"
                    className="w-full max-h-56 object-contain mx-auto"
                  />
                  <button
                    type="button"
                    onClick={() => setProofImageUrl('')}
                    className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-neutral-950/80 text-white text-[11px] font-semibold hover:bg-red-600"
                  >
                    Cambiar foto
                  </button>
                </div>
              ) : (
                <label className="w-full py-7 px-4 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 hover:bg-neutral-100 cursor-pointer flex flex-col items-center justify-center gap-2 text-center transition-colors">
                  <Upload className="w-6 h-6 text-neutral-500" />
                  <span className="text-xs font-bold text-neutral-800">
                    Toca aquí para subir tu comprobante
                  </span>
                  <span className="text-[11px] text-neutral-500">JPG o PNG desde tu galería o cámara</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Enviar Comprobante
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MODAL CHECKOUT: CONFIRMACIÓN DE PEDIDO Y PAGO DIRECTO DEL CLIENTE
// ============================================================================

const CheckoutModal = ({
  isOpen,
  onClose,
  cart,
  products,
  storeConfig,
  isWholesaleActive,
  cartSummary,
  onOrderCreated,
  onShowToast
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerPhone2, setCustomerPhone2] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('envio'); // 'envio' | 'recoger'
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('transferencia'); // 'transferencia' | 'tarjeta' | 'efectivo'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [inlineProofUploading, setInlineProofUploading] = useState(false);
  const [inlineProofSent, setInlineProofSent] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfirmedOrder(null);
    setInlineProofSent(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUploadInlineProof = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !confirmedOrder) return;
    setInlineProofUploading(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'orders'), {
        recordType: 'proof',
        folio: confirmedOrder.folio,
        senderName: confirmedOrder.customerName || '',
        reference: 'Subido al finalizar compra',
        proofImageUrl: compressed,
        createdAt: new Date().toISOString()
      });
      setInlineProofSent(true);
      onShowToast(`Comprobante adjuntado al folio ${confirmedOrder.folio}`);
    } catch (err) {
      console.error('Error subiendo comprobante:', err);
      onShowToast('No se pudo subir el comprobante', 'warning');
    } finally {
      setInlineProofUploading(false);
    }
  };

  const shippingFee =
    deliveryMethod === 'envio' ? Number(storeConfig.shippingCost) || 0 : 0;
  const finalTotal = cartSummary.subtotal + shippingFee;

  const handleCopyClabe = async () => {
    try {
      await navigator.clipboard.writeText(storeConfig.bankClabe || '');
      onShowToast('CLABE copiada al portapapeles');
    } catch {
      onShowToast('Copia manualmente la CLABE mostrada', 'warning');
    }
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerPhone2.trim() ||
      !customerEmail.trim()
    ) {
      setError('Completa tu nombre, tus 2 números de celular y tu correo electrónico.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(customerEmail.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (deliveryMethod === 'envio' && !address.trim()) {
      setError('Ingresa tu dirección completa para el envío.');
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = cart.map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const unitPrice =
          isWholesaleActive &&
          Number(prod?.wholesalePrice) > 0 &&
          Number(prod?.wholesalePrice) < Number(prod?.price)
            ? Number(prod.wholesalePrice)
            : Number(prod?.price || 0);
        const unitCost = Number(prod?.cost || 0);
        return {
          productId: item.productId,
          productName: prod?.name || 'Playera',
          colorName: item.colorName,
          size: item.size,
          quantity: item.quantity,
          unitPrice,
          unitCost
        };
      });

      const totalCost = orderItems.reduce(
        (sum, i) => sum + i.unitCost * i.quantity,
        0
      );
      const folio = `PED-${Math.floor(1000 + Math.random() * 9000)}`;

      const orderPayload = {
        folio,
        status: 'pendiente',
        createdAt: new Date().toISOString(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerPhone2: customerPhone2.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        deliveryMethod,
        address: deliveryMethod === 'envio' ? address.trim() : 'Recoger en tienda / punto de entrega',
        notes: notes.trim(),
        paymentMethod,
        isWholesale: isWholesaleActive,
        items: orderItems,
        subtotal: cartSummary.subtotal,
        savings: cartSummary.savings,
        shipping: shippingFee,
        total: finalTotal,
        totalCost,
        netProfit: Math.max(0, cartSummary.subtotal - totalCost)
      };

      const docRef = await addDoc(
        collection(db, 'artifacts', appId, 'public', 'data', 'orders'),
        orderPayload
      );

      setConfirmedOrder({ id: docRef.id, ...orderPayload });
      onOrderCreated();
    } catch (err) {
      console.error('Error creando pedido:', err);
      setError('No se pudo registrar tu pedido. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendWhatsAppProof = () => {
    if (!confirmedOrder) return;
    const cleanPhone = (storeConfig.whatsappNumber || '').replace(/\D/g, '');
    const itemsText = confirmedOrder.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.productName} (${i.colorName}, Talla ${i.size}) - ${formatMXN(
            i.unitPrice * i.quantity
          )}`
      )
      .join('\n');
    const payLabel =
      confirmedOrder.paymentMethod === 'transferencia'
        ? 'Transferencia SPEI'
        : confirmedOrder.paymentMethod === 'tarjeta'
        ? 'Link de Pago / Tarjeta'
        : 'Pago contra entrega';

    const text = `Hola ${storeConfig.storeName}, acabo de confirmar mi pedido *${confirmedOrder.folio}*:\n\n${itemsText}\n\n*Total a pagar:* ${formatMXN(
      confirmedOrder.total
    )}\n*Método de pago:* ${payLabel}\n*Entrega:* ${confirmedOrder.address}\n*Cliente:* ${
      confirmedOrder.customerName
    }\n*Celular 1:* ${confirmedOrder.customerPhone}\n*Celular 2:* ${
      confirmedOrder.customerPhone2 || 'N/A'
    }\n*Correo:* ${confirmedOrder.customerEmail || 'N/A'}\n\nTe envío mi comprobante de pago por aquí.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-neutral-950" />
            <h2 className="text-base font-bold text-neutral-950">
              {confirmedOrder ? `Pedido Confirmado (${confirmedOrder.folio})` : 'Confirmar y Pagar Pedido'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PANTALLA DE ÉXITO Y DATOS DE PAGO */}
        {confirmedOrder ? (
          <div className="p-6 overflow-y-auto space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-neutral-950">¡Tu pedido fue registrado!</h3>
              <p className="text-xs text-neutral-600">
                Folio: <strong className="text-neutral-950">{confirmedOrder.folio}</strong> · Total:{' '}
                <strong className="text-neutral-950">{formatMXN(confirmedOrder.total)}</strong>
              </p>
            </div>

            {confirmedOrder.paymentMethod === 'transferencia' && (
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-neutral-900">
                  <Building2 className="w-4 h-4" />
                  Datos para Transferencia SPEI
                </div>
                <div className="space-y-1 text-neutral-700">
                  <p>
                    Banco: <strong>{storeConfig.bankName || 'Por confirmar'}</strong>
                  </p>
                  <p>
                    Beneficiario: <strong>{storeConfig.bankHolder || storeConfig.storeName}</strong>
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono font-bold text-sm text-neutral-950 tracking-wide">
                      {storeConfig.bankClabe || 'Sin CLABE configurada'}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyClabe}
                      className="px-2.5 py-1.5 rounded-lg bg-neutral-950 text-white text-[11px] font-semibold flex items-center gap-1 hover:bg-neutral-800"
                    >
                      <Copy className="w-3 h-3" />
                      Copiar
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-neutral-500 pt-1">
                  Usa tu folio <strong>{confirmedOrder.folio}</strong> como concepto de pago.
                </p>
              </div>
            )}

            {confirmedOrder.paymentMethod === 'tarjeta' && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-blue-950">
                  <CreditCard className="w-4 h-4" />
                  Pagar con Tarjeta / Link Seguro
                </div>
                <p className="text-blue-900">
                  Haz clic en el botón para completar tu pago de{' '}
                  <strong>{formatMXN(confirmedOrder.total)}</strong> y luego envíanos tu comprobante.
                </p>
                <a
                  href={storeConfig.paymentLinkUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-700"
                >
                  Ir a pagar {formatMXN(confirmedOrder.total)}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {confirmedOrder.paymentMethod === 'efectivo' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Elegiste <strong>Pago contra entrega</strong>. Confirma tu horario de entrega por
                WhatsApp para apartar tus prendas.
              </div>
            )}

            {/* Subida directa de comprobante al panel del administrador */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                <Receipt className="w-4 h-4 text-emerald-600" />
                ¿Ya pagaste? Sube tu comprobante aquí mismo
              </div>
              {inlineProofSent ? (
                <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Comprobante recibido para el folio {confirmedOrder.folio}. ¡Gracias!
                </p>
              ) : (
                <label className="w-full py-2.5 px-3 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold hover:bg-emerald-100 cursor-pointer flex items-center justify-center gap-2 transition-colors">
                  {inlineProofUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {inlineProofUploading
                    ? 'Enviando comprobante...'
                    : 'Subir foto/captura de comprobante'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={inlineProofUploading}
                    onChange={handleUploadInlineProof}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleSendWhatsAppProof}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar comprobante por WhatsApp
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl border border-neutral-300 text-neutral-700 font-semibold text-xs hover:bg-neutral-100"
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        ) : (
          /* FORMULARIO DE CONFIRMACIÓN Y PAGO */
          <form onSubmit={handleConfirmOrder} className="p-6 overflow-y-auto space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Datos de contacto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Tu nombre completo *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Carlos Méndez"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Celular 1 (WhatsApp principal) *
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10 dígitos"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Celular 2 (Contacto alterno) *
                </label>
                <input
                  type="tel"
                  value={customerPhone2}
                  onChange={(e) => setCustomerPhone2(e.target.value)}
                  placeholder="10 dígitos (respaldo)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>

            {/* Tipo de Entrega */}
            <div>
              <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                Forma de entrega
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('envio')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    deliveryMethod === 'envio'
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-300'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  Envío ({shippingFee > 0 ? formatMXN(storeConfig.shippingCost) : 'Gratis'})
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('recoger')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    deliveryMethod === 'recoger'
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-300'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  Recoger ($0)
                </button>
              </div>
            </div>

            {deliveryMethod === 'envio' && (
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Dirección de envío (Calle, colonia, ciudad y CP) *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Av. Paseo Tabasco #123, Col. Centro, Villahermosa, Tab."
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            )}

            {/* Método de Pago */}
            <div>
              <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                ¿Cómo deseas pagar?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'transferencia', label: 'Transferencia SPEI', icon: Building2 },
                  { id: 'tarjeta', label: 'Tarjeta / Link', icon: CreditCard },
                  { id: 'efectivo', label: 'Contra entrega', icon: DollarSign }
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        paymentMethod === opt.id
                          ? 'bg-neutral-950 text-white border-neutral-950'
                          : 'bg-white text-neutral-700 border-neutral-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 mb-1">
                Notas adicionales (opcional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Referencias de casa, horario de entrega..."
                className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>

            {/* Resumen de Totales */}
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal ({cartSummary.itemCount} prendas)</span>
                <span className="font-semibold text-neutral-900">
                  {formatMXN(cartSummary.subtotal)}
                </span>
              </div>
              {cartSummary.savings > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Ahorro Oferta ({storeConfig.wholesaleMinQty || 3}+ pzas)</span>
                  <span>-{formatMXN(cartSummary.savings)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Envío</span>
                <span className="font-semibold text-neutral-900">
                  {shippingFee > 0 ? formatMXN(shippingFee) : 'Gratis'}
                </span>
              </div>
              <div className="pt-2 mt-1 border-t border-neutral-200 flex justify-between text-base font-black text-neutral-950">
                <span>Total a pagar</span>
                <span>{formatMXN(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirmar Pedido ({formatMXN(finalTotal)})
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MODAL DE ALTA / EDICIÓN DE PLAYERA (CON COSTO, MAYOREO Y FOTO POR COLOR)
// ============================================================================

const ProductFormModal = ({
  isOpen,
  onClose,
  initialProduct,
  onSave,
  categories = CATEGORIES,
  storeConfig
}) => {
  const safeCategories = categories.length > 0 ? categories : CATEGORIES;
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(safeCategories[0]);
  const [price, setPrice] = useState('350');
  const [wholesalePrice, setWholesalePrice] = useState('300');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [cost, setCost] = useState('160');
  const [badge, setBadge] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [variants, setVariants] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialProduct) {
      setCode(initialProduct.code || '');
      setName(initialProduct.name || '');
      setCategory(initialProduct.category || safeCategories[0]);
      setPrice(String(initialProduct.price ?? 350));
      setWholesalePrice(initialProduct.wholesalePrice ? String(initialProduct.wholesalePrice) : '');
      setCompareAtPrice(initialProduct.compareAtPrice ? String(initialProduct.compareAtPrice) : '');
      setCost(initialProduct.cost ? String(initialProduct.cost) : '0');
      setBadge(initialProduct.badge || '');
      setImageUrl(initialProduct.imageUrl || '');
      setVariants(
        (initialProduct.variants || []).map((v) => ({
          ...v,
          imageUrl: v.imageUrl || '',
          stock: { CH: 0, M: 0, G: 0, XL: 0, ...(v.stock || {}) }
        }))
      );
    } else {
      setCode(`PR-${String(Date.now()).slice(-4)}`);
      setName('');
      setCategory(safeCategories[0]);
      setPrice('350');
      setWholesalePrice('300');
      setCompareAtPrice('');
      setCost('160');
      setBadge('');
      setImageUrl('');
      setVariants([
        {
          colorName: 'Negro',
          colorHex: '#171717',
          imageUrl: '',
          stock: { CH: 3, M: 5, G: 4, XL: 2 }
        }
      ]);
    }
  }, [isOpen, initialProduct]);

  if (!isOpen) return null;

  const handleMainFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProductImageWithWatermark(file, storeConfig, 800, 0.78);
      setImageUrl(compressed);
      setError('');
    } catch (err) {
      setError(err.message || 'No se pudo procesar la imagen.');
    }
  };

  const handleVariantFileUpload = async (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProductImageWithWatermark(file, storeConfig, 640, 0.74);
      handleVariantChange(idx, 'imageUrl', compressed);
      setError('');
    } catch (err) {
      setError(err.message || 'No se pudo procesar la imagen del color.');
    }
  };

  const handleAddVariant = () => {
    const usedNames = new Set(variants.map((v) => v.colorName));
    const nextColor =
      PRESET_COLORS.find((c) => !usedNames.has(c.name)) || {
        name: `Color ${variants.length + 1}`,
        hex: '#525252'
      };
    setVariants((prev) => [
      ...prev,
      {
        colorName: nextColor.name,
        colorHex: nextColor.hex,
        imageUrl: '',
        stock: { CH: 2, M: 3, G: 3, XL: 1 }
      }
    ]);
  };

  const handleRemoveVariant = (idx) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVariantChange = (idx, field, value) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  const handleVariantStockChange = (idx, size, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, stock: { ...v.stock, [size]: num } } : v))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Ingresa el nombre del modelo.');
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Ingresa un precio de venta válido mayor a 0.');
      return;
    }
    if (variants.length === 0) {
      setError('Agrega al menos un color.');
      return;
    }

    const productData = {
      id: initialProduct?.id || `ply-${Date.now()}`,
      code: code.trim().toUpperCase() || `PR-${String(Date.now()).slice(-4)}`,
      name: name.trim(),
      category,
      price: parsedPrice,
      wholesalePrice: Math.max(0, Number(wholesalePrice) || 0),
      compareAtPrice: Math.max(0, Number(compareAtPrice) || 0),
      cost: Math.max(0, Number(cost) || 0),
      badge,
      imageUrl: imageUrl.trim(),
      variants: variants.map((v) => ({
        colorName: v.colorName.trim() || 'Color',
        colorHex: v.colorHex || '#171717',
        imageUrl: (v.imageUrl || '').trim(),
        stock: {
          CH: Number(v.stock?.CH) || 0,
          M: Number(v.stock?.M) || 0,
          G: Number(v.stock?.G) || 0,
          XL: Number(v.stock?.XL) || 0
        }
      }))
    };

    onSave(productData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <h2 className="text-base font-bold text-neutral-950">
            {initialProduct ? 'Editar Playera' : 'Nueva Playera'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Datos básicos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Código de prenda
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Ej. OV-07"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Nombre del modelo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Playera Oversize Vintage"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950"
              >
                {(category && !safeCategories.includes(category)
                  ? [category, ...safeCategories]
                  : safeCategories
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Etiqueta promocional
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950"
              >
                {BADGE_OPTIONS.map((b) => (
                  <option key={b || 'none'} value={b}>
                    {b || 'Sin etiqueta'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Precios y Costo */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            <div>
              <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                Precio Regular
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                Precio Oferta (3+)
              </label>
              <input
                type="number"
                min="0"
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                placeholder="Opcional"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                Precio Anterior
              </label>
              <input
                type="number"
                min="0"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Tachado"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                Tu Costo (Privado)
              </label>
              <input
                type="number"
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Foto general opcional */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Foto general (opcional — también puedes subir foto por cada color abajo)
              </label>
              <div className="flex items-center gap-2">
                {storeConfig?.watermarkEnabled !== false && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Marca de agua activa
                  </span>
                )}
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Quitar foto
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-white border border-neutral-200 flex items-center justify-center overflow-hidden shrink-0">
                {imageUrl ? (
                  <img src={imageUrl} alt="Vista previa" className="w-full h-full object-cover" />
                ) : (
                  <TShirtSVG
                    color={variants[0]?.colorHex || '#171717'}
                    category={category}
                    className="w-14 h-14"
                  />
                )}
              </div>
              <div className="flex-1 w-full flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Subir foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMainFileUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="O pega la URL de una foto..."
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
            </div>
          </div>

          {/* Variantes de colores y tallas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                Colores, Foto por Color y Stock por Talla
              </span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-3 py-1.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar color
              </button>
            </div>

            {variants.map((variant, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="color"
                    value={variant.colorHex}
                    onChange={(e) => handleVariantChange(idx, 'colorHex', e.target.value)}
                    className="w-9 h-9 rounded-lg border border-neutral-300 cursor-pointer bg-white shrink-0"
                  />
                  <input
                    type="text"
                    value={variant.colorName}
                    onChange={(e) => handleVariantChange(idx, 'colorName', e.target.value)}
                    placeholder="Nombre del color"
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-neutral-950"
                  />
                  <label className="px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 cursor-pointer flex items-center gap-1.5 shrink-0">
                    <Camera className="w-3.5 h-3.5" />
                    {variant.imageUrl ? 'Cambiar foto' : 'Foto color'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleVariantFileUpload(idx, e)}
                      className="hidden"
                    />
                  </label>
                  {variant.imageUrl && (
                    <button
                      type="button"
                      onClick={() => handleVariantChange(idx, 'imageUrl', '')}
                      className="text-[11px] font-semibold text-red-600 hover:underline"
                    >
                      Quitar
                    </button>
                  )}
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50"
                      title="Eliminar color"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {variant.imageUrl && (
                  <div className="flex items-center gap-2.5">
                    <img
                      src={variant.imageUrl}
                      alt={variant.colorName}
                      className="w-12 h-12 rounded-lg object-cover border border-neutral-200 bg-white"
                    />
                    <span className="text-[11px] text-emerald-700 font-semibold">
                      Foto lista para {variant.colorName}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2">
                  {SIZES.map((sz) => (
                    <div key={sz}>
                      <label className="block text-[10px] font-bold text-neutral-500 text-center mb-1">
                        Talla {sz}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={variant.stock?.[sz] ?? 0}
                        onChange={(e) => handleVariantStockChange(idx, sz, e.target.value)}
                        className="w-full py-2 rounded-lg border border-neutral-300 bg-white text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-neutral-950"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              {initialProduct ? 'Guardar cambios' : 'Crear playera'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL ESCÁNER RÁPIDO POR SKU / CÓDIGO DE PRENDA (ADMIN)
// ============================================================================

const QuickScannerModal = ({ isOpen, onClose, products, onAdjustStock, onShowToast }) => {
  const [query, setQuery] = useState('');
  const [actionMode, setActionMode] = useState('out'); // 'out' (-1) | 'in' (+1)
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [isOpen]);

  const allSkus = useMemo(() => {
    const items = [];
    products.forEach((p) => {
      (p.variants || []).forEach((v) => {
        SIZES.forEach((sz) => {
          items.push({
            sku: buildSkuCode(p.code || p.id, v.colorName, sz),
            productId: p.id,
            productCode: p.code || '',
            productName: p.name,
            colorName: v.colorName,
            colorHex: v.colorHex,
            size: sz,
            stock: v.stock?.[sz] || 0
          });
        });
      });
    });
    return items;
  }, [products]);

  const filteredSkus = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allSkus.slice(0, 12);
    return allSkus
      .filter(
        (item) =>
          item.sku.toLowerCase().includes(q) ||
          item.productCode.toLowerCase().includes(q) ||
          item.productName.toLowerCase().includes(q) ||
          item.colorName.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allSkus, query]);

  if (!isOpen) return null;

  const handleScanSubmit = (e) => {
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) return;

    const exact = allSkus.find((item) => item.sku === clean);
    if (!exact) {
      onShowToast(`No se encontró el SKU exacto "${clean}"`, 'warning');
      return;
    }

    const delta = actionMode === 'out' ? -1 : 1;
    if (delta < 0 && exact.stock <= 0) {
      onShowToast(`${exact.sku} ya está agotado (0 pzas)`, 'warning');
      return;
    }
    onAdjustStock(exact.productId, exact.colorName, exact.size, delta);
    onShowToast(
      `${delta > 0 ? '+1 entrada' : '-1 salida'}: ${exact.productName} (${exact.colorName}/${exact.size})`
    );
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-neutral-950" />
            <h3 className="font-bold text-neutral-950 text-sm">Escáner Rápido de SKU</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActionMode('out')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                actionMode === 'out'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Modo Salida / Venta (-1)
            </button>
            <button
              type="button"
              onClick={() => setActionMode('in')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                actionMode === 'in'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Modo Entrada (+1)
            </button>
          </div>

          <form onSubmit={handleScanSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Escanea etiqueta QR o escribe SKU (ej. OV-01-NEG-M)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-neutral-950"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 shrink-0"
            >
              Aplicar
            </button>
          </form>

          <div className="border border-neutral-200 rounded-xl divide-y divide-neutral-100 max-h-72 overflow-y-auto">
            {filteredSkus.length === 0 ? (
              <p className="p-4 text-center text-xs text-neutral-500">
                No se encontraron prendas con ese código.
              </p>
            ) : (
              filteredSkus.map((item) => (
                <div
                  key={item.sku}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white hover:bg-neutral-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900 truncate">
                        {item.productName} · {item.colorName} ({item.size})
                      </p>
                      <p className="text-[10px] font-mono text-neutral-500">
                        {item.sku} · Stock: <strong>{item.stock}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={item.stock <= 0}
                      onClick={() => {
                        onAdjustStock(item.productId, item.colorName, item.size, -1);
                        onShowToast(`-1 salida: ${item.sku}`);
                      }}
                      className="w-7 h-7 rounded-lg border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-red-600 hover:text-white hover:border-red-600 disabled:opacity-35"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAdjustStock(item.productId, item.colorName, item.size, 1);
                        onShowToast(`+1 entrada: ${item.sku}`);
                      }}
                      className="w-7 h-7 rounded-lg border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL PARA IMPRIMIR ETIQUETAS QR POR VARIANTE (ADMIN)
// ============================================================================

const PrintLabelsModal = ({ isOpen, onClose, data, storeConfig, onShowToast }) => {
  const product = data?.product || null;

  const variantItems = useMemo(() => {
    if (!product) return [];
    const items = [];
    (product.variants || []).forEach((v) => {
      SIZES.forEach((sz) => {
        items.push({
          sku: buildSkuCode(product.code || product.id, v.colorName, sz),
          colorName: v.colorName,
          colorHex: v.colorHex,
          size: sz,
          stock: v.stock?.[sz] || 0
        });
      });
    });
    return items;
  }, [product]);

  const [counts, setCounts] = useState({});

  useEffect(() => {
    if (!isOpen || !product) return;
    const initial = {};
    variantItems.forEach((item) => {
      if (data?.initialCounts && item.sku in data.initialCounts) {
        initial[item.sku] = data.initialCounts[item.sku];
      } else {
        initial[item.sku] = item.stock;
      }
    });
    setCounts(initial);
  }, [isOpen, product, variantItems, data]);

  if (!isOpen || !product) return null;

  const handleSetCount = (sku, raw) => {
    const val = Math.min(100, Math.max(0, parseInt(raw, 10) || 0));
    setCounts((prev) => ({ ...prev, [sku]: val }));
  };

  const totalLabels = Object.values(counts).reduce((sum, n) => sum + (Number(n) || 0), 0);

  const handlePrint = () => {
    const labelsHtml = [];
    variantItems.forEach((item) => {
      const qty = Number(counts[item.sku]) || 0;
      for (let i = 0; i < qty; i += 1) {
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
          item.sku
        )}`;
        labelsHtml.push(`
          <div class="label">
            <div class="store">${(storeConfig?.storeName || 'TIENDA').toUpperCase()}</div>
            <img src="${qrUrl}" alt="${item.sku}" />
            <div class="sku">${item.sku}</div>
            <div class="name">${product.name}</div>
            <div class="meta">${item.colorName} · Talla ${item.size} · ${formatMXN(product.price)}</div>
          </div>
        `);
      }
    });

    const win = window.open('', '_blank', 'width=800,height=650');
    if (!win) {
      onShowToast('Permite ventanas emergentes para imprimir etiquetas', 'warning');
      return;
    }

    win.document.write(`
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <title>Etiquetas QR - ${product.name}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
            .label { border: 1px dashed #999; border-radius: 10px; padding: 10px; text-align: center; page-break-inside: avoid; }
            .store { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; margin-bottom: 6px; }
            .label img { width: 96px; height: 96px; margin: 0 auto; display: block; }
            .sku { font-family: monospace; font-size: 11px; font-weight: 800; margin-top: 6px; }
            .name { font-size: 11px; font-weight: 700; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .meta { font-size: 10px; color: #444; margin-top: 2px; }
            @media print { body { margin: 6px; } }
          </style>
        </head>
        <body>
          <div class="grid">${labelsHtml.join('')}</div>
          <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 400); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-neutral-950" />
            <h3 className="font-bold text-neutral-950 text-sm">
              Etiquetas QR — {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-neutral-600">
              Define cuántas etiquetas imprimir por cada color y talla:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = {};
                  variantItems.forEach((i) => {
                    next[i.sku] = i.stock;
                  });
                  setCounts(next);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-200"
              >
                Usar stock
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = {};
                  variantItems.forEach((i) => {
                    next[i.sku] = 0;
                  });
                  setCounts(next);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-200"
              >
                Limpiar
              </button>
            </div>
          </div>

          <div className="border border-neutral-200 rounded-xl divide-y divide-neutral-100 max-h-56 overflow-y-auto">
            {variantItems.map((item) => (
              <div
                key={item.sku}
                className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-900">
                      {item.colorName} · Talla {item.size}
                    </p>
                    <p className="text-[10px] font-mono text-neutral-500">
                      {item.sku} (Stock: {item.stock})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSetCount(item.sku, (counts[item.sku] || 0) - 1)}
                    className="w-7 h-7 rounded-lg border border-neutral-300 flex items-center justify-center hover:bg-neutral-100"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={counts[item.sku] ?? 0}
                    onChange={(e) => handleSetCount(item.sku, e.target.value)}
                    className="w-12 py-1 text-center text-xs font-bold border border-neutral-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleSetCount(item.sku, (counts[item.sku] || 0) + 1)}
                    className="w-7 h-7 rounded-lg border border-neutral-300 flex items-center justify-center hover:bg-neutral-100"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-neutral-600">
            Total a imprimir: <strong className="text-neutral-950">{totalLabels} etiquetas</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 hover:bg-neutral-200"
            >
              Cerrar
            </button>
            <button
              type="button"
              disabled={totalLabels === 0}
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 disabled:opacity-40 flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Imprimir Etiquetas QR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL ENTRADA DE MERCANCÍA NUEVA (CON IMAGEN + GENERACIÓN DE QR)
// ============================================================================

const MerchandiseEntryModal = ({
  isOpen,
  onClose,
  products,
  onSubmitEntry,
  categories = CATEGORIES,
  storeConfig
}) => {
  const safeCategories = categories.length > 0 ? categories : CATEGORIES;
  const [entryType, setEntryType] = useState('new'); // 'new' | 'restock'
  const [selectedProductId, setSelectedProductId] = useState('');
  const [supplierNote, setSupplierNote] = useState('');

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(safeCategories[0]);
  const [price, setPrice] = useState('380');
  const [wholesalePrice, setWholesalePrice] = useState('320');
  const [cost, setCost] = useState('170');
  const [badge, setBadge] = useState('Nuevo');
  const [imageUrl, setImageUrl] = useState('');

  const [variants, setVariants] = useState([
    { colorName: 'Negro', colorHex: '#171717', imageUrl: '', stock: { CH: 5, M: 5, G: 5, XL: 3 } }
  ]);
  const [restockColorIdx, setRestockColorIdx] = useState(0);
  const [restockQty, setRestockQty] = useState({ CH: 0, M: 0, G: 0, XL: 0 });
  const [restockImageUrl, setRestockImageUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSupplierNote('');
    setEntryType('new');
    setCode(`PR-${String(Date.now()).slice(-4)}`);
    setName('');
    setCategory(safeCategories[0]);
    setPrice('380');
    setWholesalePrice('320');
    setCost('170');
    setBadge('Nuevo');
    setImageUrl('');
    setVariants([
      { colorName: 'Negro', colorHex: '#171717', imageUrl: '', stock: { CH: 5, M: 5, G: 5, XL: 3 } }
    ]);
    setSelectedProductId(products[0]?.id || '');
    setRestockColorIdx(0);
    setRestockQty({ CH: 2, M: 4, G: 4, XL: 2 });
    setRestockImageUrl('');
  }, [isOpen, products]);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === selectedProductId) || null;

  const handleUploadImage = async (e, targetSetter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProductImageWithWatermark(file, storeConfig, 800, 0.78);
      targetSetter(compressed);
      setError('');
    } catch (err) {
      setError(err.message || 'No se pudo procesar la imagen.');
    }
  };

  const handleAddVariant = () => {
    const used = new Set(variants.map((v) => v.colorName));
    const nextColor =
      PRESET_COLORS.find((c) => !used.has(c.name)) || {
        name: `Color ${variants.length + 1}`,
        hex: '#525252'
      };
    setVariants((prev) => [
      ...prev,
      {
        colorName: nextColor.name,
        colorHex: nextColor.hex,
        imageUrl: '',
        stock: { CH: 3, M: 5, G: 4, XL: 2 }
      }
    ]);
  };

  const handleVariantField = (idx, field, value) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  const handleVariantStock = (idx, sz, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, stock: { ...v.stock, [sz]: num } } : v))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (entryType === 'new') {
      if (!name.trim()) {
        setError('Ingresa el nombre del modelo nuevo.');
        return;
      }
      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
        setError('Ingresa un precio regular válido.');
        return;
      }
      const totalIncoming = variants.reduce(
        (sum, v) => sum + SIZES.reduce((s, sz) => s + (Number(v.stock?.[sz]) || 0), 0),
        0
      );
      if (totalIncoming <= 0) {
        setError('Ingresa al menos 1 pieza en alguna talla.');
        return;
      }

      setSaving(true);
      try {
        const newProduct = {
          id: `ply-${Date.now()}`,
          code: code.trim().toUpperCase() || `PR-${String(Date.now()).slice(-4)}`,
          name: name.trim(),
          category,
          price: parsedPrice,
          wholesalePrice: Math.max(0, Number(wholesalePrice) || 0),
          compareAtPrice: 0,
          cost: Math.max(0, Number(cost) || 0),
          badge,
          imageUrl: imageUrl.trim(),
          variants: variants.map((v) => ({
            colorName: v.colorName.trim() || 'Color',
            colorHex: v.colorHex || '#171717',
            imageUrl: (v.imageUrl || '').trim(),
            stock: {
              CH: Number(v.stock?.CH) || 0,
              M: Number(v.stock?.M) || 0,
              G: Number(v.stock?.G) || 0,
              XL: Number(v.stock?.XL) || 0
            }
          }))
        };
        await onSubmitEntry({
          type: 'new',
          product: newProduct,
          note: supplierNote.trim() || 'Entrada mercancía nueva'
        });
        onClose();
      } finally {
        setSaving(false);
      }
    } else {
      if (!selectedProduct) {
        setError('Selecciona una playera existente para resurtir.');
        return;
      }
      const targetVariant = selectedProduct.variants?.[restockColorIdx];
      if (!targetVariant) {
        setError('Selecciona un color válido.');
        return;
      }
      const totalIncoming = SIZES.reduce((s, sz) => s + (Number(restockQty[sz]) || 0), 0);
      if (totalIncoming <= 0) {
        setError('Ingresa al menos 1 pieza a resurtir.');
        return;
      }

      setSaving(true);
      try {
        await onSubmitEntry({
          type: 'restock',
          product: selectedProduct,
          colorName: targetVariant.colorName,
          addedStock: restockQty,
          newImageUrl: restockImageUrl.trim(),
          note: supplierNote.trim() || 'Resurtido de mercancía'
        });
        onClose();
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-neutral-950">
              Entrada de Mercancía Nueva + Etiquetas QR
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setEntryType('new');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                entryType === 'new' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600'
              }`}
            >
              Modelo Nuevo (con imagen)
            </button>
            <button
              type="button"
              onClick={() => {
                setEntryType('restock');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                entryType === 'restock' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600'
              }`}
            >
              Resurtir Modelo Existente
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-600 mb-1">
              Proveedor / Lote / Nota de entrada (opcional)
            </label>
            <input
              type="text"
              value={supplierNote}
              onChange={(e) => setSupplierNote(e.target.value)}
              placeholder="Ej. Lote Dic 2026 · Proveedor Textil Norte"
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
            />
          </div>

          {entryType === 'new' ? (
            <>
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-24 h-24 rounded-xl bg-white border border-neutral-200 flex items-center justify-center overflow-hidden shrink-0">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Vista previa" className="w-full h-full object-cover" />
                  ) : (
                    <TShirtSVG
                      color={variants[0]?.colorHex || '#171717'}
                      category={category}
                      className="w-20 h-20"
                    />
                  )}
                </div>
                <div className="flex-1 w-full space-y-2">
                  <label className="block text-xs font-bold text-neutral-700">
                    Fotografía de la mercancía nueva
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      Subir foto / Cámara
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadImage(e, setImageUrl)}
                        className="hidden"
                      />
                    </label>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-xs text-red-600 font-semibold hover:underline"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="O pega URL de imagen..."
                    className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Código de prenda *
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Ej. OV-07"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm font-mono font-bold uppercase"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Nombre de la playera *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Heavyweight Vintage Wash"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Categoría
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white"
                  >
                    {safeCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Etiqueta
                  </label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white"
                  >
                    {BADGE_OPTIONS.map((b) => (
                      <option key={b || 'none'} value={b}>
                        {b || 'Sin etiqueta'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                    Precio Regular
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                    Oferta (3+ pzas)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                    Costo Unitario
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-emerald-300 bg-white text-sm font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-neutral-600">
                    Colores y Piezas Entrantes
                  </span>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="px-3 py-1 rounded-lg bg-neutral-950 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Otro color
                  </button>
                </div>

                {variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) => handleVariantField(idx, 'colorHex', e.target.value)}
                        className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer bg-white"
                      />
                      <input
                        type="text"
                        value={v.colorName}
                        onChange={(e) => handleVariantField(idx, 'colorName', e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-semibold"
                      />
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {SIZES.map((sz) => (
                        <div key={sz}>
                          <label className="block text-[10px] font-bold text-neutral-500 text-center mb-1">
                            +{sz}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={v.stock?.[sz] ?? 0}
                            onChange={(e) => handleVariantStock(idx, sz, e.target.value)}
                            className="w-full py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-bold text-center"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Selecciona el modelo a resurtir
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    setRestockColorIdx(0);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code ? `[${p.code}] ` : ''}
                      {p.name} ({p.category}) — {formatMXN(p.price)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                      Color que estás ingresando
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(selectedProduct.variants || []).map((v, idx) => (
                        <button
                          key={v.colorName}
                          type="button"
                          onClick={() => setRestockColorIdx(idx)}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                            restockColorIdx === idx
                              ? 'bg-neutral-950 text-white border-neutral-950'
                              : 'bg-white text-neutral-700 border-neutral-300'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-neutral-300"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          {v.colorName}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between gap-3">
                    <span className="text-xs text-neutral-600 font-medium">
                      ¿Actualizar foto de este color? (opcional)
                    </span>
                    <label className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-800 hover:bg-neutral-100 cursor-pointer flex items-center gap-1.5 shrink-0">
                      <Camera className="w-3.5 h-3.5" />
                      {restockImageUrl ? 'Foto cargada ✓' : 'Subir foto'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadImage(e, setRestockImageUrl)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <span className="text-xs font-bold text-emerald-900">
                      Piezas nuevas que se sumarán al stock actual:
                    </span>
                    <div className="grid grid-cols-4 gap-2.5">
                      {SIZES.map((sz) => {
                        const current =
                          selectedProduct.variants?.[restockColorIdx]?.stock?.[sz] || 0;
                        return (
                          <div key={sz} className="text-center">
                            <label className="block text-[10px] font-bold text-emerald-800 mb-1">
                              Talla {sz} (Hay {current})
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={restockQty[sz] ?? 0}
                              onChange={(e) =>
                                setRestockQty((prev) => ({
                                  ...prev,
                                  [sz]: Math.max(0, parseInt(e.target.value, 10) || 0)
                                }))
                              }
                              className="w-full py-2 rounded-lg border border-emerald-300 bg-white text-sm font-black text-center"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <QrCode className="w-4 h-4" />
              )}
              Registrar Entrada y Generar Etiquetas QR
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// MODAL DE AUTENTICACIÓN (EXCLUSIVO ADMINISTRADOR)
// ============================================================================

const AuthModal = ({ isOpen, onClose, hasExistingAdmin, usersLoaded, onAuthSuccess }) => {
  const canRegisterFirstAdmin = usersLoaded && !hasExistingAdmin;
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccessMsg('');
    setPassword('');
    setMode(canRegisterFirstAdmin ? 'register' : 'login');
  }, [isOpen, canRegisterFirstAdmin]);

  if (!isOpen) return null;

  const translateAuthError = (code) => {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Correo o contraseña incorrectos.';
      case 'auth/email-already-in-use':
        return 'Este correo ya está registrado. Intenta iniciar sesión.';
      case 'auth/weak-password':
        return 'La contraseña debe tener al menos 6 caracteres.';
      case 'auth/invalid-email':
        return 'Ingresa un correo electrónico válido.';
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Espera unos minutos e intenta de nuevo.';
      default:
        return 'No se pudo completar el acceso. Intenta de nuevo.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === 'reset') {
      if (!normalizedEmail || !/\S+@\S+\.\S+/.test(normalizedEmail)) {
        setError('Ingresa un correo electrónico válido.');
        return;
      }

      setLoading(true);
      try {
        // Verifica directamente en Firestore que el correo esté registrado como administrador
        const existingUsersSnap = await getDocs(
          collection(db, 'artifacts', appId, 'public', 'data', 'users')
        );
        const isRegisteredAdmin = existingUsersSnap.docs.some((d) => {
          const data = d.data();
          return (
            data?.role === 'admin' &&
            (data?.email || '').trim().toLowerCase() === normalizedEmail
          );
        });

        if (!isRegisteredAdmin) {
          setError('Este correo no está registrado como administrador.');
          return;
        }

        auth.languageCode = 'es';
        await sendPasswordResetEmail(auth, normalizedEmail);
        setSuccessMsg(
          `Enviamos un enlace de recuperación a ${normalizedEmail}. Revisa tu bandeja de entrada o carpeta de spam.`
        );
      } catch (err) {
        setError(translateAuthError(err.code));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!normalizedEmail || !password.trim()) {
      setError('Completa tu correo y contraseña.');
      return;
    }
    if (mode === 'register' && !canRegisterFirstAdmin) {
      setMode('login');
      setError('El registro de nuevos administradores está cerrado. Inicia sesión con tu cuenta.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
        onAuthSuccess('Bienvenido, Administrador');
      } else {
        // Doble verificación directa en Firestore para impedir más de un administrador
        const existingUsersSnap = await getDocs(
          collection(db, 'artifacts', appId, 'public', 'data', 'users')
        );
        const alreadyHasAdmin = existingUsersSnap.docs.some((d) => d.data()?.role === 'admin');
        if (alreadyHasAdmin) {
          setMode('login');
          setError('Ya existe un administrador registrado. El registro está deshabilitado.');
          return;
        }

        const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', cred.user.uid), {
          uid: cred.user.uid,
          name: name.trim() || 'Administrador',
          email: normalizedEmail,
          role: 'admin',
          createdAt: new Date().toISOString()
        });
        onAuthSuccess('Cuenta de Administrador creada con éxito');
      }
      onClose();
    } catch (err) {
      setError(translateAuthError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-neutral-900" />
            <h2 className="text-base font-bold text-neutral-950">
              {mode === 'reset' ? 'Recuperar Acceso Admin' : 'Acceso Administrador'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {canRegisterFirstAdmin && mode !== 'reset' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs leading-relaxed">
              <strong>Configuración inicial:</strong> Crea tu cuenta única de{' '}
              <strong>Administrador</strong>. Al finalizar, esta opción desaparecerá
              automáticamente para mayor seguridad.
            </div>
          )}

          {canRegisterFirstAdmin && mode !== 'reset' && (
            <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  mode === 'login' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  mode === 'register' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-600'
                }`}
              >
                Crear Cuenta Admin
              </button>
            </div>
          )}

          {mode === 'reset' && (
            <p className="text-xs text-neutral-600 leading-relaxed">
              Ingresa el correo electrónico de administrador registrado. Solo si coincide con tu
              cuenta te enviaremos un enlace seguro para restablecer tu contraseña.
            </p>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'register' && canRegisterFirstAdmin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Tu nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Dueño de tienda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tutienda.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                />
              </div>
              {mode === 'login' && (
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-neutral-700 hover:text-neutral-950 underline"
                  >
                    ¿Olvidaste tu contraseña? Recuperar acceso
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'reset'
              ? 'Enviar enlace de recuperación'
              : mode === 'register' && canRegisterFirstAdmin
              ? 'Crear Cuenta de Administrador'
              : 'Entrar al Panel'}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              className="w-full py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950"
            >
              Volver a Iniciar Sesión
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// APLICACIÓN PRINCIPAL (TIENDA DIRECTA + PANEL ADMIN EN TIEMPO REAL)
// ============================================================================

export default function App() {
  // Autenticación
  const [user, setUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Datos sincronizados desde Firestore
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentProofs, setPaymentProofs] = useState([]);
  const [movements, setMovements] = useState([]);
  const [storeConfig, setStoreConfig] = useState(INITIAL_STORE_CONFIG);
  const [cart, setCart] = useState([]);
  const seededRef = useRef(false);

  // Navegación y UI
  const [activeMode, setActiveMode] = useState('client'); // 'client' | 'admin'
  const [adminTab, setAdminTab] = useState('orders'); // 'orders' | 'inventory' | 'history' | 'settings'
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [viewingProof, setViewingProof] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [printLabelsData, setPrintLabelsData] = useState(null);
  const [sizeGuideCategory, setSizeGuideCategory] = useState(null);

  // Filtros Vista Cliente
  const [clientSearch, setClientSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState('Todas');

  // Filtros Vista Admin
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStockFilter, setAdminStockFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('todos');
  const [orderSearch, setOrderSearch] = useState('');

  // Modales y notificaciones
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  // Gestión de categorías editables
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState('');

  const categoriesList = useMemo(() => {
    const raw =
      Array.isArray(storeConfig.categories) && storeConfig.categories.length > 0
        ? storeConfig.categories
        : CATEGORIES;
    return raw.map((c) => String(c).trim()).filter(Boolean);
  }, [storeConfig.categories]);

  useEffect(() => {
    if (selectedCategory !== 'Todas' && !categoriesList.includes(selectedCategory)) {
      setSelectedCategory('Todas');
    }
  }, [categoriesList, selectedCategory]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  // Actualiza título y favicon de la pestaña con el nombre y logo de tu tienda
  useEffect(() => {
    if (storeConfig.storeName) {
      document.title = storeConfig.storeName;
    }
    if (storeConfig.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = storeConfig.logoUrl;
    }
  }, [storeConfig.storeName, storeConfig.logoUrl]);

  // 1. Inicialización de Firebase Auth
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth.currentUser) {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
          } else {
            await signInAnonymously(auth);
          }
        }
      } catch (err) {
        console.error('Error inicializando autenticación:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Listeners en tiempo real de Firestore
  useEffect(() => {
    if (!user) return;
    setIsSyncing(true);

    const productsCol = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const unsubProducts = onSnapshot(
      productsCol,
      async (snapshot) => {
        if (snapshot.empty && !seededRef.current) {
          seededRef.current = true;
          try {
            await Promise.all(
              INITIAL_PRODUCTS.map((item) =>
                setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', item.id), item)
              )
            );
          } catch (seedErr) {
            console.error('Error cargando catálogo inicial:', seedErr);
          }
          return;
        }
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setProducts(list);
        setIsSyncing(false);
      },
      (err) => {
        console.error('Error escuchando productos:', err);
        setIsSyncing(false);
      }
    );

    const ordersCol = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
    const unsubOrders = onSnapshot(
      ordersCol,
      (snapshot) => {
        const docs = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(docs.filter((d) => d.recordType !== 'proof'));
        setPaymentProofs(docs.filter((d) => d.recordType === 'proof'));
      },
      (err) => console.error('Error escuchando pedidos:', err)
    );

    const movementsCol = collection(db, 'artifacts', appId, 'public', 'data', 'movements');
    const unsubMovements = onSnapshot(
      movementsCol,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
          .slice(0, 100);
        setMovements(list);
      },
      (err) => console.error('Error escuchando movimientos:', err)
    );

    const configDoc = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store');
    const unsubConfig = onSnapshot(
      configDoc,
      (snap) => {
        if (snap.exists()) {
          setStoreConfig({ ...INITIAL_STORE_CONFIG, ...snap.data() });
        }
      },
      (err) => console.error('Error escuchando configuración:', err)
    );

    const usersCol = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const unsubUsers = onSnapshot(
      usersCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsersList(list);
        setUsersLoaded(true);
      },
      (err) => console.error('Error escuchando usuarios:', err)
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubMovements();
      unsubConfig();
      unsubUsers();
    };
  }, [user]);

  const hasExistingAdmin = useMemo(
    () => usersList.some((u) => u.role === 'admin'),
    [usersList]
  );

  const isAdmin = useMemo(() => {
    if (!user || user.isAnonymous) return false;
    return usersList.some((u) => u.uid === user.uid && u.role === 'admin');
  }, [user, usersList]);

  useEffect(() => {
    if (!isAdmin && activeMode === 'admin') {
      setActiveMode('client');
    }
  }, [isAdmin, activeMode]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      setActiveMode('client');
      showToast('Sesión cerrada');
    } catch (err) {
      console.error('Error cerrando sesión:', err);
      showToast('No se pudo cerrar sesión', 'warning');
    }
  };

  const proofsByFolio = useMemo(() => {
    const map = {};
    paymentProofs.forEach((proof) => {
      const key = (proof.folio || '').trim().toUpperCase();
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(proof);
    });
    return map;
  }, [paymentProofs]);

  const unmatchedProofs = useMemo(() => {
    const existingFolios = new Set(
      orders.map((o) => (o.folio || '').trim().toUpperCase())
    );
    const q = orderSearch.trim().toLowerCase();
    return paymentProofs.filter((p) => {
      const key = (p.folio || '').trim().toUpperCase();
      if (existingFolios.has(key)) return false;
      if (!q) return true;
      return (
        key.toLowerCase().includes(q) ||
        (p.senderName || '').toLowerCase().includes(q) ||
        (p.reference || '').toLowerCase().includes(q)
      );
    });
  }, [paymentProofs, orders, orderSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const folioKey = (o.folio || '').trim().toUpperCase();
      const hasProof = (proofsByFolio[folioKey]?.length || 0) > 0;

      if (orderStatusFilter === 'con_comprobante') {
        if (!hasProof) return false;
      } else if (orderStatusFilter !== 'todos' && o.status !== orderStatusFilter) {
        return false;
      }

      if (!q) return true;
      return (
        folioKey.toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        (o.customerPhone2 || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderStatusFilter, orderSearch, proofsByFolio]);

  // ==========================================================================
  // LÓGICA DE CARRITO Y MAYOREO AUTOMÁTICO
  // ==========================================================================

  const wholesaleMinQty = Math.max(2, Number(storeConfig.wholesaleMinQty) || 3);

  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const isWholesale = itemCount >= wholesaleMinQty;
    let retailTotal = 0;
    let subtotal = 0;

    cart.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return;
      const retail = Number(prod.price) || 0;
      const wholesale = Number(prod.wholesalePrice) || 0;
      const unit = isWholesale && wholesale > 0 && wholesale < retail ? wholesale : retail;
      retailTotal += retail * item.quantity;
      subtotal += unit * item.quantity;
    });

    return {
      itemCount,
      isWholesale,
      retailTotal,
      subtotal,
      savings: Math.max(0, retailTotal - subtotal),
      missingForWholesale: Math.max(0, wholesaleMinQty - itemCount)
    };
  }, [cart, products, wholesaleMinQty]);

  const handleAddToCart = (product, colorName, colorHex, size) => {
    const variant = product.variants?.find((v) => v.colorName === colorName);
    const maxStock = variant?.stock?.[size] || 0;
    if (maxStock <= 0) return;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.productId === product.id && i.colorName === colorName && i.size === size
      );
      if (existingIdx >= 0) {
        if (prev[existingIdx].quantity >= maxStock) {
          showToast('Alcanzaste el límite disponible para esta talla', 'warning');
          return prev;
        }
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + 1
        };
        showToast(`Agregado: ${product.name} (${size})`);
        return updated;
      }
      showToast(`Agregado: ${product.name} (${size})`);
      return [...prev, { productId: product.id, colorName, colorHex, size, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (item, delta) => {
    const prod = products.find((p) => p.id === item.productId);
    const variant = prod?.variants?.find((v) => v.colorName === item.colorName);
    const maxStock = variant?.stock?.[item.size] || 0;

    setCart((prev) =>
      prev
        .map((i) => {
          if (
            i.productId === item.productId &&
            i.colorName === item.colorName &&
            i.size === item.size
          ) {
            const nextQty = i.quantity + delta;
            if (nextQty <= 0) return null;
            if (nextQty > maxStock) {
              showToast('Alcanzaste el límite disponible para esta talla', 'warning');
              return i;
            }
            return { ...i, quantity: nextQty };
          }
          return i;
        })
        .filter(Boolean)
    );
  };

  const handleDownloadStatus = async (product, variant) => {
    try {
      await generateWhatsAppStatusImage(product, variant, storeConfig);
      showToast('Imagen descargada lista para tu Estado de WhatsApp');
    } catch {
      showToast('No se pudo generar la imagen', 'warning');
    }
  };

  // ==========================================================================
  // LÓGICA DE ADMINISTRACIÓN EN FIRESTORE (EXCLUSIVO ADMIN)
  // ==========================================================================

  const handleAdjustStock = async (productId, colorName, size, delta, note = '') => {
    if (!isAdmin) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    let didChange = false;
    const updatedVariants = (prod.variants || []).map((v) => {
      if (v.colorName !== colorName) return v;
      const current = v.stock?.[size] || 0;
      const next = Math.max(0, current + delta);
      if (next === current) return v;
      didChange = true;
      return { ...v, stock: { ...v.stock, [size]: next } };
    });

    if (!didChange) return;

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', productId), {
        variants: updatedVariants
      });

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'movements'), {
        date: new Date().toISOString(),
        productName: prod.name,
        colorName,
        size,
        delta,
        type: delta > 0 ? 'entrada' : 'salida',
        note
      });
    } catch (err) {
      console.error('Error actualizando stock:', err);
      showToast('Error al actualizar stock en la nube', 'warning');
    }
  };

  const handleConfirmOrderPayment = async (order) => {
    if (!isAdmin || order.status !== 'pendiente') return;
    try {
      const productMap = {};
      order.items.forEach((item) => {
        if (!productMap[item.productId]) {
          const prod = products.find((p) => p.id === item.productId);
          if (prod) {
            productMap[item.productId] = {
              ...prod,
              variants: (prod.variants || []).map((v) => ({
                ...v,
                stock: { ...v.stock }
              }))
            };
          }
        }
        const targetProd = productMap[item.productId];
        if (targetProd) {
          const variant = targetProd.variants.find((v) => v.colorName === item.colorName);
          if (variant) {
            const current = variant.stock?.[item.size] || 0;
            variant.stock[item.size] = Math.max(0, current - item.quantity);
          }
        }
      });

      await Promise.all(
        Object.values(productMap).map((updatedProd) =>
          updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', updatedProd.id), {
            variants: updatedProd.variants
          })
        )
      );

      await Promise.all(
        order.items.map((item) =>
          addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'movements'), {
            date: new Date().toISOString(),
            productName: item.productName,
            colorName: item.colorName,
            size: item.size,
            delta: -item.quantity,
            type: 'salida',
            note: `Pedido ${order.folio} (${order.customerName})`
          })
        )
      );

      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'orders', order.id), {
        status: 'confirmado',
        confirmedAt: new Date().toISOString()
      });

      showToast(`Pedido ${order.folio} confirmado y stock descontado`);
    } catch (err) {
      console.error('Error confirmando pedido:', err);
      showToast('Error al confirmar el pedido', 'warning');
    }
  };

  const handleCancelOrder = async (order) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'orders', order.id), {
        status: 'cancelado'
      });
      showToast(`Pedido ${order.folio} cancelado`, 'warning');
    } catch (err) {
      console.error('Error cancelando pedido:', err);
    }
  };

  const handleSaveProduct = async (savedProduct) => {
    if (!isAdmin) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'products', savedProduct.id),
        savedProduct
      );
      showToast(`Guardado en tiempo real: ${savedProduct.name}`);
    } catch (err) {
      console.error('Error guardando playera:', err);
      showToast('Error al guardar playera', 'warning');
    }
  };

  const handleMerchandiseEntry = async (payload) => {
    if (!isAdmin) return;
    try {
      if (payload.type === 'new') {
        const { product, note } = payload;
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'products', product.id),
          product
        );

        const initialCounts = {};
        const movementPromises = [];
        (product.variants || []).forEach((v) => {
          SIZES.forEach((sz) => {
            const qty = Number(v.stock?.[sz]) || 0;
            const sku = buildSkuCode(product.code || product.id, v.colorName, sz);
            initialCounts[sku] = qty;
            if (qty > 0) {
              movementPromises.push(
                addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'movements'), {
                  date: new Date().toISOString(),
                  productName: product.name,
                  colorName: v.colorName,
                  size: sz,
                  delta: qty,
                  type: 'entrada',
                  note
                })
              );
            }
          });
        });
        await Promise.all(movementPromises);

        showToast(`Mercancía registrada: ${product.name}`);
        setPrintLabelsData({ product, initialCounts });
      } else {
        const { product, colorName, addedStock, newImageUrl, note } = payload;
        const updatedVariants = (product.variants || []).map((v) => {
          if (v.colorName !== colorName) return v;
          const nextStock = { ...v.stock };
          SIZES.forEach((sz) => {
            nextStock[sz] = (Number(nextStock[sz]) || 0) + (Number(addedStock[sz]) || 0);
          });
          return {
            ...v,
            imageUrl: newImageUrl || v.imageUrl || '',
            stock: nextStock
          };
        });

        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', product.id), {
          variants: updatedVariants
        });

        const initialCounts = {};
        const movementPromises = [];
        SIZES.forEach((sz) => {
          const qty = Number(addedStock[sz]) || 0;
          const sku = buildSkuCode(product.code || product.id, colorName, sz);
          initialCounts[sku] = qty;
          if (qty > 0) {
            movementPromises.push(
              addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'movements'), {
                date: new Date().toISOString(),
                productName: product.name,
                colorName,
                size: sz,
                delta: qty,
                type: 'entrada',
                note
              })
            );
          }
        });
        await Promise.all(movementPromises);

        const updatedProduct = { ...product, variants: updatedVariants };
        showToast(`Resurtido guardado: ${product.name} (${colorName})`);
        setPrintLabelsData({ product: updatedProduct, initialCounts });
      }
    } catch (err) {
      console.error('Error registrando entrada de mercancía:', err);
      showToast('Error al guardar la entrada de mercancía', 'warning');
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', deleteTarget.id));
      showToast(`Eliminado: ${deleteTarget.name}`, 'warning');
      setDeleteTarget(null);
    } catch (err) {
      console.error('Error eliminando playera:', err);
      showToast('Error al eliminar playera', 'warning');
    }
  };

  const handleUploadStoreLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedLogo = await compressLogoFile(file, 512);
      setStoreConfig((prev) => ({ ...prev, logoUrl: compressedLogo }));
      showToast('Logo cargado (presiona "Guardar configuración" para publicarlo)');
    } catch (err) {
      showToast(err.message || 'No se pudo cargar el logo', 'warning');
    }
  };

  const handleUploadBackgroundImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedBg = await compressImageFile(file, 1100, 0.72);
      setStoreConfig((prev) => ({ ...prev, backgroundImageUrl: compressedBg }));
      showToast('Fondo cargado (presiona "Guardar configuración" para publicarlo)');
    } catch (err) {
      showToast(err.message || 'No se pudo cargar la imagen de fondo', 'warning');
    }
  };

  const handleSaveStoreConfig = async () => {
    if (!isAdmin) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'), storeConfig);
      showToast('Configuración guardada en la nube');
    } catch (err) {
      console.error('Error guardando configuración:', err);
      showToast('Error al guardar configuración', 'warning');
    }
  };

  const handleAddCategory = async () => {
    if (!isAdmin) return;
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      showToast('Escribe el nombre de la nueva categoría', 'warning');
      return;
    }
    if (categoriesList.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Esa categoría ya existe', 'warning');
      return;
    }
    const nextCategories = [...categoriesList, trimmed];
    const nextConfig = { ...storeConfig, categories: nextCategories };
    setStoreConfig(nextConfig);
    setNewCategoryName('');
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'), nextConfig);
      showToast(`Categoría "${trimmed}" agregada`);
    } catch (err) {
      console.error('Error agregando categoría:', err);
      showToast('No se pudo guardar la categoría', 'warning');
    }
  };

  const handleRenameCategory = async (idx) => {
    if (!isAdmin) return;
    const oldName = categoriesList[idx];
    const trimmed = editingCategoryValue.trim();
    if (!trimmed) {
      showToast('El nombre de la categoría no puede estar vacío', 'warning');
      return;
    }
    if (trimmed === oldName) {
      setEditingCategoryIndex(null);
      setEditingCategoryValue('');
      return;
    }
    if (
      categoriesList.some(
        (c, i) => i !== idx && c.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      showToast('Ya existe otra categoría con ese nombre', 'warning');
      return;
    }

    const nextCategories = categoriesList.map((c, i) => (i === idx ? trimmed : c));
    const nextConfig = { ...storeConfig, categories: nextCategories };
    setStoreConfig(nextConfig);
    setEditingCategoryIndex(null);
    setEditingCategoryValue('');

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'), nextConfig);
      const affectedProducts = products.filter((p) => p.category === oldName);
      if (affectedProducts.length > 0) {
        await Promise.all(
          affectedProducts.map((p) =>
            updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', p.id), {
              category: trimmed
            })
          )
        );
      }
      showToast(`Categoría actualizada: "${oldName}" → "${trimmed}"`);
    } catch (err) {
      console.error('Error renombrando categoría:', err);
      showToast('No se pudo actualizar la categoría', 'warning');
    }
  };

  const handleDeleteCategory = async (catName) => {
    if (!isAdmin) return;
    if (categoriesList.length <= 1) {
      showToast('Debe existir al menos una categoría', 'warning');
      return;
    }
    const nextCategories = categoriesList.filter((c) => c !== catName);
    const nextConfig = { ...storeConfig, categories: nextCategories };
    setStoreConfig(nextConfig);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'), nextConfig);
      showToast(`Categoría "${catName}" eliminada`, 'warning');
    } catch (err) {
      console.error('Error eliminando categoría:', err);
      showToast('No se pudo eliminar la categoría', 'warning');
    }
  };

  const handleResetDemoData = async () => {
    if (!isAdmin) return;
    try {
      await Promise.all(
        INITIAL_PRODUCTS.map((item) =>
          setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', item.id), item)
        )
      );
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'),
        INITIAL_STORE_CONFIG
      );
      showToast('Catálogo inicial restaurado');
    } catch (err) {
      console.error('Error restaurando catálogo:', err);
    }
  };

  // Exportadores CSV (Excel)
  const handleExportInventoryCSV = () => {
    const headers = [
      'Código Prenda',
      'SKU',
      'Modelo',
      'Categoría',
      'Color',
      'Talla',
      'Stock',
      'Precio Regular',
      `Precio Oferta (${wholesaleMinQty}+ pzas)`,
      'Costo Unitario',
      'Valor Venta',
      'Ganancia Potencial'
    ];
    const rows = [];
    products.forEach((p) => {
      (p.variants || []).forEach((v) => {
        SIZES.forEach((sz) => {
          const qty = v.stock?.[sz] || 0;
          const price = Number(p.price) || 0;
          const cost = Number(p.cost) || 0;
          rows.push([
            p.code || '',
            buildSkuCode(p.code || p.id, v.colorName, sz),
            p.name,
            p.category,
            v.colorName,
            sz,
            qty,
            price,
            p.wholesalePrice || '',
            cost,
            qty * price,
            qty * Math.max(0, price - cost)
          ]);
        });
      });
    });
    downloadCSV(`inventario-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast('Inventario exportado a Excel (CSV)');
  };

  const handleExportOrdersCSV = () => {
    const headers = [
      'Folio',
      'Fecha',
      'Estado',
      'Cliente',
      'Celular 1 (WhatsApp)',
      'Celular 2',
      'Correo Electrónico',
      'Método Pago',
      'Entrega',
      'Prendas',
      'Subtotal',
      'Envío',
      'Total',
      'Costo',
      'Ganancia Neta'
    ];
    const rows = orders.map((o) => [
      o.folio,
      formatDateTime(o.createdAt),
      o.status,
      o.customerName,
      o.customerPhone,
      o.customerPhone2 || '',
      o.customerEmail || '',
      o.paymentMethod,
      o.deliveryMethod,
      (o.items || []).map((i) => `${i.quantity}x ${i.productName} (${i.colorName}/${i.size})`).join(' | '),
      o.subtotal || 0,
      o.shipping || 0,
      o.total || 0,
      o.totalCost || 0,
      o.netProfit || 0
    ]);
    downloadCSV(`pedidos-ventas-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast('Reporte de ventas exportado a Excel (CSV)');
  };

  // ==========================================================================
  // KPIs FINANCIEROS Y FILTROS
  // ==========================================================================

  const kpis = useMemo(() => {
    let totalPieces = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let totalValue = 0;
    let totalInventoryCost = 0;

    products.forEach((p) => {
      const price = Number(p.price) || 0;
      const cost = Number(p.cost) || 0;
      (p.variants || []).forEach((v) => {
        SIZES.forEach((sz) => {
          const qty = v.stock?.[sz] || 0;
          totalPieces += qty;
          totalValue += qty * price;
          totalInventoryCost += qty * cost;
          if (qty === 0) outOfStockCount += 1;
          else if (qty <= 2) lowStockCount += 1;
        });
      });
    });

    const pendingOrdersCount = orders.filter((o) => o.status === 'pendiente').length;
    const confirmedOrders = orders.filter((o) => o.status === 'confirmado');
    const realizedSales = confirmedOrders.reduce((s, o) => s + (Number(o.subtotal) || 0), 0);
    const realizedProfit = confirmedOrders.reduce((s, o) => s + (Number(o.netProfit) || 0), 0);

    return {
      totalPieces,
      lowStockCount,
      outOfStockCount,
      totalValue,
      potentialProfit: Math.max(0, totalValue - totalInventoryCost),
      pendingOrdersCount,
      realizedSales,
      realizedProfit
    };
  }, [products, orders]);

  const filteredClientProducts = useMemo(() => {
    const q = clientSearch.toLowerCase().trim();
    return products.filter((p) => {
      const matchesSearch =
        (p.name || '').toLowerCase().includes(q) ||
        (p.code || '').toLowerCase().includes(q);
      const matchesCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
      const matchesSize =
        selectedSizeFilter === 'Todas' ||
        (p.variants || []).some((v) => (v.stock?.[selectedSizeFilter] || 0) > 0);
      return matchesSearch && matchesCategory && matchesSize;
    });
  }, [products, clientSearch, selectedCategory, selectedSizeFilter]);

  const filteredAdminProducts = useMemo(() => {
    const q = adminSearch.toLowerCase().trim();
    return products.filter((p) => {
      const matchesSearch =
        (p.name || '').toLowerCase().includes(q) ||
        (p.code || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (adminStockFilter === 'low') {
        return (p.variants || []).some((v) =>
          SIZES.some((sz) => (v.stock?.[sz] || 0) >= 1 && (v.stock?.[sz] || 0) <= 2)
        );
      }
      if (adminStockFilter === 'out') {
        return (p.variants || []).some((v) => SIZES.some((sz) => (v.stock?.[sz] || 0) === 0));
      }
      return true;
    });
  }, [products, adminSearch, adminStockFilter]);

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white relative">
      {/* IMAGEN DE FONDO DIFUMINADA (SI ESTÁ CONFIGURADA) */}
      {storeConfig.backgroundImageUrl && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
        >
          <img
            src={storeConfig.backgroundImageUrl}
            alt=""
            className="w-full h-full object-cover scale-110 transition-all duration-500"
            style={{
              filter: `blur(${Number(storeConfig.backgroundBlur ?? 10)}px)`,
              opacity: Math.min(1, Math.max(0.05, Number(storeConfig.backgroundOpacity ?? 25) / 100))
            }}
          />
        </div>
      )}

      {/* AVISO SI AÚN NO SE PEGAN LAS CLAVES EN PRODUCCIÓN */}
      {isUsingPlaceholderConfig && (
        <div className="relative z-40 bg-amber-500 text-neutral-950 px-4 py-2.5 text-center text-xs font-bold">
          Falta conectar Firebase: abre <code className="underline">CatalogoPlayeras.jsx</code> y
          pega tus claves dentro de <code>PRODUCTION_FIREBASE_CONFIG</code> para activar el stock en
          tiempo real.
        </div>
      )}

      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[76px] sm:min-h-[84px] py-2 flex items-center justify-between gap-2 sm:gap-4">
          {/* Marca + Logo personalizado */}
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            {storeConfig.logoUrl ? (
              <div className="h-14 sm:h-16 min-w-[56px] sm:min-w-[64px] max-w-[150px] sm:max-w-[200px] rounded-2xl bg-white border border-neutral-200/90 shadow-xs flex items-center justify-center overflow-hidden shrink-0 p-1">
                <img
                  src={storeConfig.logoUrl}
                  alt={storeConfig.storeName}
                  className="max-h-full max-w-full w-auto h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-neutral-950 text-white flex items-center justify-center font-black text-base tracking-tighter shrink-0 shadow-xs">
                {getStoreInitials(storeConfig.storeName)}
              </div>
            )}
            <div className="truncate">
              <div className="flex items-center gap-2">
                <h1 className="font-black text-sm sm:text-base tracking-tight text-neutral-950 truncate">
                  {storeConfig.storeName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  En vivo
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 hidden sm:block">
                {isAdmin
                  ? 'Modo Administrador'
                  : storeConfig.storeSlogan || `Envíos a todo México · Oferta desde ${wholesaleMinQty} pzas`}
              </p>
            </div>
          </div>

          {/* Selector de Vista: EXCLUSIVO ADMIN */}
          {isAdmin && (
            <div className="bg-neutral-100 p-1 rounded-xl border border-neutral-200 flex items-center">
              <button
                type="button"
                onClick={() => setActiveMode('client')}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all ${
                  activeMode === 'client'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                <Store className="w-4 h-4" />
                <span className="hidden sm:inline">Tienda</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('admin')}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all relative ${
                  activeMode === 'admin'
                    ? 'bg-neutral-950 text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Panel Admin</span>
                {kpis.pendingOrdersCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black leading-none">
                    {kpis.pendingOrdersCount}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Acciones Derecha */}
          <div className="flex items-center gap-2">
            {!user || user.isAnonymous ? (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="p-2 sm:px-3 sm:py-2 rounded-xl border border-neutral-200 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                title="Acceso Administrador"
              >
                <Lock className="w-4 h-4" />
                <span className="hidden md:inline">Admin</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="p-2 sm:px-3 sm:py-2 rounded-xl border border-neutral-200 text-neutral-600 hover:text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Salir</span>
              </button>
            )}

            {activeMode === 'client' ? (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 sm:px-4 sm:py-2 rounded-xl bg-neutral-950 text-white hover:bg-neutral-800 transition-colors flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-semibold">Carrito</span>
                {cartSummary.itemCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-neutral-950 text-[11px] font-bold flex items-center justify-center">
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>
            ) : (
              isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsProductModalOpen(true);
                  }}
                  className="p-2.5 sm:px-4 sm:py-2 rounded-xl bg-neutral-950 text-white hover:bg-neutral-800 transition-colors flex items-center gap-1.5 text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Nueva Playera</span>
                </button>
              )
            )}
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VISTA CLIENTE (CATÁLOGO DIRECTO PARA PEDIR Y PAGAR)                  */}
      {/* ==================================================================== */}
      {activeMode === 'client' && (
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {/* Banner promocional editable por temporada */}
          {storeConfig.promoEnabled !== false && (() => {
            const theme = PROMO_THEMES[storeConfig.promoColor] || PROMO_THEMES.neutral;
            return (
              <div
                className={`${theme.bg} rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm transition-colors`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className={`w-4 h-4 shrink-0 ${theme.icon}`} />
                  <span>
                    {storeConfig.promoTitle && (
                      <strong className="mr-1.5">{storeConfig.promoTitle}</strong>
                    )}
                    {storeConfig.promoText ||
                      `Agrega ${wholesaleMinQty} o más playeras (modelos y tallas combinables) al carrito y obtén precio de oferta al instante.`}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMode('admin');
                        setAdminTab('settings');
                      }}
                      className={`text-xs font-bold underline flex items-center gap-1 ${theme.link}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Editar oferta
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSizeGuideCategory('Oversize')}
                    className={`text-xs font-bold underline flex items-center gap-1 ${theme.link}`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    Ver guía de tallas
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Buscador y Filtros */}
          <section className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-950">
                  Catálogo en Línea
                </h2>
                <p className="text-sm text-neutral-500">
                  Elige tus prendas, confirma tu pedido y paga de forma segura.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setIsProofModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs shrink-0 transition-colors"
                >
                  <Receipt className="w-4 h-4" />
                  Enviar Comprobante
                </button>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Buscar por nombre o código..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {['Todas', ...categoriesList].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-neutral-950 text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-neutral-500 flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Talla disponible:
                </span>
                {['Todas', ...SIZES].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSizeFilter(sz)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                      selectedSizeFilter === sz
                        ? 'bg-neutral-950 text-white border-neutral-950'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-900'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Grid de Productos */}
          {isSyncing && products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-neutral-400 animate-spin mx-auto" />
              <p className="text-sm text-neutral-500 font-medium">Cargando catálogo en tiempo real...</p>
            </div>
          ) : filteredClientProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
              <Package className="w-10 h-10 text-neutral-300 mx-auto" />
              <h3 className="font-bold text-neutral-900">No encontramos playeras con esos filtros</h3>
              <button
                type="button"
                onClick={() => {
                  setClientSearch('');
                  setSelectedCategory('Todas');
                  setSelectedSizeFilter('Todas');
                }}
                className="px-4 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredClientProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeConfig={storeConfig}
                  onAddToCart={handleAddToCart}
                  onOpenSizeGuide={(cat) => setSizeGuideCategory(cat)}
                  onDownloadStatus={handleDownloadStatus}
                  cart={cart}
                />
              ))}
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* PANEL ADMIN (EXCLUSIVO PARA ADMINISTRADOR)                           */}
      {/* ==================================================================== */}
      {activeMode === 'admin' && isAdmin && (
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {/* KPIs Financieros y Operativos */}
          <section className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
            <div className="bg-white p-4 rounded-2xl border border-neutral-200">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold mb-1">
                <span>Pedidos Pend.</span>
                <ClipboardList className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-neutral-950">{kpis.pendingOrdersCount}</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-neutral-200">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold mb-1">
                <span>Stock Total</span>
                <Package className="w-4 h-4 text-neutral-400" />
              </div>
              <p className="text-2xl font-black text-neutral-950">{kpis.totalPieces} pzas</p>
            </div>

            <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
              <div className="flex items-center justify-between text-amber-800 text-xs font-semibold mb-1">
                <span>Stock Bajo</span>
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-black text-amber-900">{kpis.lowStockCount}</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-neutral-200">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold mb-1">
                <span>Valor Inventario</span>
                <Layers className="w-4 h-4 text-neutral-400" />
              </div>
              <p className="text-xl font-black text-neutral-950">{formatMXN(kpis.totalValue)}</p>
              <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                Utilidad est.: {formatMXN(kpis.potentialProfit)}
              </p>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <div className="flex items-center justify-between text-emerald-800 text-xs font-semibold mb-1">
                <span>Ventas Cobradas</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-xl font-black text-emerald-950">{formatMXN(kpis.realizedSales)}</p>
            </div>

            <div className="bg-neutral-950 text-white p-4 rounded-2xl">
              <div className="flex items-center justify-between text-neutral-400 text-xs font-semibold mb-1">
                <span>Ganancia Neta</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xl font-black tracking-tight text-emerald-400">
                {formatMXN(kpis.realizedProfit)}
              </p>
            </div>
          </section>

          {/* Sub-navegación Admin */}
          <div className="flex items-center justify-between gap-3 border-b border-neutral-200 overflow-x-auto">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAdminTab('orders')}
                className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
                  adminTab === 'orders'
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                Pedidos ({orders.length})
                {kpis.pendingOrdersCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black">
                    {kpis.pendingOrdersCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('inventory')}
                className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
                  adminTab === 'inventory'
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Package className="w-4 h-4" />
                Inventario
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('history')}
                className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
                  adminTab === 'history'
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <History className="w-4 h-4" />
                Movimientos ({movements.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('settings')}
                className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
                  adminTab === 'settings'
                    ? 'border-neutral-950 text-neutral-950'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Settings className="w-4 h-4" />
                Pagos y Tienda
              </button>
            </div>

            {/* Acciones rápidas de Admin */}
            <div className="flex items-center gap-2 pb-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsEntryModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1.5 shadow-xs"
              >
                <PackagePlus className="w-3.5 h-3.5" />
                Entrada Mercancía
              </button>
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                Escáner SKU
              </button>
              <button
                type="button"
                onClick={handleExportInventoryCSV}
                className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white text-neutral-700 text-xs font-semibold hover:bg-neutral-100 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                Excel Stock
              </button>
            </div>
          </div>

          {/* PESTAÑA 1: PEDIDOS DE CLIENTES */}
          {adminTab === 'orders' && (
            <section className="space-y-4">
              {/* Buscador por Folio / Número de Venta */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Buscar por folio (ej. PED-4821), cliente o celular..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                  />
                  {orderSearch && (
                    <button
                      type="button"
                      onClick={() => setOrderSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleExportOrdersCSV}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 flex items-center justify-center gap-1.5 shrink-0"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  Exportar Ventas (Excel)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'pendiente', label: 'Pendientes' },
                  { id: 'con_comprobante', label: `Con comprobante (${paymentProofs.length})` },
                  { id: 'confirmado', label: 'Confirmados' },
                  { id: 'cancelado', label: 'Cancelados' }
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setOrderStatusFilter(st.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      orderStatusFilter === st.id
                        ? 'bg-neutral-950 text-white border-neutral-950'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center space-y-2">
                  <ClipboardList className="w-10 h-10 text-neutral-300 mx-auto" />
                  <p className="text-sm font-semibold text-neutral-800">
                    {orderSearch
                      ? `No encontramos ningún pedido con "${orderSearch}"`
                      : 'Aún no hay pedidos en esta sección'}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {orderSearch
                      ? 'Verifica el número de folio (ej. PED-1234) o limpia la búsqueda.'
                      : 'Cuando tus clientes confirmen un pedido desde el enlace de la tienda, aparecerá aquí al instante.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => {
                    const orderProofs =
                      proofsByFolio[(order.folio || '').trim().toUpperCase()] || [];

                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-black text-sm text-neutral-950">
                                {order.folio}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                  order.status === 'confirmado'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : order.status === 'cancelado'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {order.status}
                              </span>
                              {orderProofs.length > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                                  <Receipt className="w-3 h-3" />
                                  Comprobante adjunto
                                </span>
                              )}
                              <span className="text-xs text-neutral-400">
                                {formatDateTime(order.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-neutral-900 mt-1">
                              {order.customerName}{' '}
                              <span className="font-normal text-neutral-500">
                                · Cel 1: {order.customerPhone}
                                {order.customerPhone2 ? ` · Cel 2: ${order.customerPhone2}` : ''}
                              </span>
                            </p>
                            {order.customerEmail && (
                              <p className="text-xs text-neutral-500 mt-0.5">
                                Correo: <strong className="text-neutral-700">{order.customerEmail}</strong>
                              </p>
                            )}
                            <p className="text-xs text-neutral-500 mt-0.5">
                              Pago: <strong className="capitalize">{order.paymentMethod}</strong> ·{' '}
                              Entrega: {order.address}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-black text-neutral-950">
                              {formatMXN(order.total)}
                            </p>
                            <p className="text-[11px] font-semibold text-emerald-700">
                              Ganancia neta: {formatMXN(order.netProfit)}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {(order.items || []).map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between text-xs bg-neutral-50 px-3 py-2 rounded-lg"
                            >
                              <span>
                                <strong>{item.quantity}x</strong> {item.productName} ·{' '}
                                <span className="text-neutral-600">
                                  {item.colorName} / Talla <strong>{item.size}</strong>
                                </span>
                              </span>
                              <span className="font-bold text-neutral-900">
                                {formatMXN(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Comprobantes de pago adjuntos a este folio */}
                        {orderProofs.length > 0 && (
                          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                            <p className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                              <Receipt className="w-3.5 h-3.5 text-blue-600" />
                              Comprobante(s) enviado(s) por el cliente:
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                              {orderProofs.map((proof) => (
                                <button
                                  key={proof.id}
                                  type="button"
                                  onClick={() => setViewingProof(proof)}
                                  className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-blue-200 hover:border-blue-500 transition-colors text-left"
                                >
                                  <img
                                    src={proof.proofImageUrl}
                                    alt={`Comprobante ${proof.folio}`}
                                    className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                                  />
                                  <div className="pr-1">
                                    <p className="text-xs font-bold text-neutral-900 flex items-center gap-1">
                                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                                      Ver comprobante
                                    </p>
                                    <p className="text-[10px] text-neutral-500">
                                      {formatDateTime(proof.createdAt)}
                                    </p>
                                    {proof.reference && (
                                      <p className="text-[10px] text-neutral-600 truncate max-w-[160px]">
                                        Ref: {proof.reference}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {order.status === 'pendiente' && (
                          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order)}
                              className="px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                            >
                              Cancelar pedido
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmOrderPayment(order)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Confirmar pago y descontar stock
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Comprobantes recibidos cuyo folio no coincidió exactamente */}
              {unmatchedProofs.length > 0 && (
                <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Comprobantes recibidos sin folio coincidente ({unmatchedProofs.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {unmatchedProofs.map((proof) => (
                      <button
                        key={proof.id}
                        type="button"
                        onClick={() => setViewingProof(proof)}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-amber-200 hover:border-amber-500 text-left transition-colors"
                      >
                        <img
                          src={proof.proofImageUrl}
                          alt={`Comprobante ${proof.folio}`}
                          className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-black text-neutral-950 truncate">
                            {proof.folio}
                          </p>
                          <p className="text-[11px] text-neutral-600 truncate">
                            {proof.senderName || 'Sin nombre'}
                          </p>
                          <p className="text-[10px] text-neutral-400">
                            {formatDateTime(proof.createdAt)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* PESTAÑA 2: INVENTARIO RÁPIDO */}
          {adminTab === 'inventory' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Buscar por código, modelo o categoría..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'low', label: 'Stock bajo' },
                    { id: 'out', label: 'Agotados' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAdminStockFilter(f.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        adminStockFilter === f.id
                          ? 'bg-neutral-950 text-white border-neutral-950'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredAdminProducts.map((product) => {
                  const totalStock = getProductTotalStock(product);
                  const margin = Math.max(0, (Number(product.price) || 0) - (Number(product.cost) || 0));
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center overflow-hidden shrink-0">
                            {product.variants?.[0]?.imageUrl || product.imageUrl ? (
                              <img
                                src={product.variants?.[0]?.imageUrl || product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <TShirtSVG
                                color={product.variants?.[0]?.colorHex || '#171717'}
                                category={product.category}
                                className="w-10 h-10"
                              />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              {product.code && (
                                <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-black bg-neutral-950 text-white">
                                  {product.code}
                                </span>
                              )}
                              <h3 className="font-bold text-neutral-950 text-base">{product.name}</h3>
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-600">
                                {product.category}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                              <span>
                                Venta: <strong className="text-neutral-900">{formatMXN(product.price)}</strong>
                              </span>
                              {product.wholesalePrice > 0 && (
                                <span>
                                  · Oferta ({wholesaleMinQty}+):{' '}
                                  <strong className="text-amber-700">
                                    {formatMXN(product.wholesalePrice)}
                                  </strong>
                                </span>
                              )}
                              <span>
                                · Costo: <strong className="text-neutral-700">{formatMXN(product.cost)}</strong>
                              </span>
                              <span className="text-emerald-700 font-semibold">
                                · Ganancia: +{formatMXN(margin)}/pza
                              </span>
                              <span>
                                · Total:{' '}
                                <strong className={totalStock === 0 ? 'text-red-600' : 'text-neutral-900'}>
                                  {totalStock} pzas
                                </strong>
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPrintLabelsData({ product })}
                            className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-950 hover:text-white flex items-center gap-1.5 transition-colors"
                            title="Generar e imprimir etiquetas QR"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Etiquetas QR
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setIsProductModalOpen(true);
                            }}
                            className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="p-2 rounded-xl border border-neutral-200 text-neutral-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200"
                            title="Eliminar playera"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {(product.variants || []).map((variant) => (
                          <div
                            key={variant.colorName}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-xl bg-neutral-50 border border-neutral-200/70"
                          >
                            <div className="flex items-center gap-2.5 min-w-[140px]">
                              <span
                                className="w-5 h-5 rounded-full border border-neutral-300 shrink-0"
                                style={{ backgroundColor: variant.colorHex }}
                              />
                              <span className="font-semibold text-sm text-neutral-800">
                                {variant.colorName}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
                              {SIZES.map((sz) => {
                                const qty = variant.stock?.[sz] || 0;
                                const isOut = qty === 0;
                                const isLow = qty >= 1 && qty <= 2;

                                return (
                                  <div
                                    key={sz}
                                    className={`flex items-center justify-between p-2 rounded-xl border transition-colors ${
                                      isOut
                                        ? 'bg-red-50 border-red-200'
                                        : isLow
                                        ? 'bg-amber-50 border-amber-200'
                                        : 'bg-white border-neutral-200'
                                    }`}
                                  >
                                    <div className="flex flex-col pl-1">
                                      <span className="text-[10px] font-bold uppercase text-neutral-500">
                                        {sz}
                                      </span>
                                      <span
                                        className={`text-sm font-black leading-none mt-0.5 ${
                                          isOut
                                            ? 'text-red-600'
                                            : isLow
                                            ? 'text-amber-700'
                                            : 'text-neutral-950'
                                        }`}
                                      >
                                        {qty}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={isOut}
                                        onClick={() =>
                                          handleAdjustStock(product.id, variant.colorName, sz, -1)
                                        }
                                        className="w-7 h-7 rounded-lg bg-white border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-neutral-950 hover:text-white disabled:opacity-35"
                                        title="Descontar 1"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAdjustStock(product.id, variant.colorName, sz, 1)
                                        }
                                        className="w-7 h-7 rounded-lg bg-white border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-neutral-950 hover:text-white"
                                        title="Sumar 1"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* PESTAÑA 3: HISTORIAL DE MOVIMIENTOS */}
          {adminTab === 'history' && (
            <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-neutral-200">
                <h3 className="font-bold text-neutral-950">Historial de Movimientos</h3>
                <p className="text-xs text-neutral-500">
                  Entradas manuales, salidas rápidas y descuentos automáticos por pedidos confirmados.
                </p>
              </div>

              {movements.length === 0 ? (
                <div className="p-10 text-center text-sm text-neutral-500">
                  Aún no hay movimientos registrados.
                </div>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {movements.map((mov) => (
                    <div
                      key={mov.id}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-neutral-50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            mov.delta > 0
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {mov.delta > 0 ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-neutral-900 truncate">
                            {mov.productName}
                          </p>
                          <p className="text-xs text-neutral-500">
                            Color: {mov.colorName} · Talla: <strong>{mov.size}</strong>
                            {mov.note ? ` · ${mov.note}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            mov.delta > 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {mov.delta > 0 ? `+${mov.delta} Entrada` : `${mov.delta} Salida`}
                        </span>
                        <p className="text-[11px] text-neutral-400 mt-1">
                          {formatDateTime(mov.date)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* PESTAÑA 4: CONFIGURACIÓN DE PAGOS Y TIENDA */}
          {adminTab === 'settings' && (
            <section className="max-w-2xl bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
              <div>
                <h3 className="font-bold text-neutral-950 text-lg">Configuración de Tienda y Pagos</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Personaliza tu logo, nombre de marca, datos bancarios SPEI y link de cobro con tarjeta.
                </p>
              </div>

              {/* LOGO DE LA TIENDA */}
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-28 h-28 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center overflow-hidden shrink-0 p-2 shadow-xs">
                  {storeConfig.logoUrl ? (
                    <img
                      src={storeConfig.logoUrl}
                      alt="Logo de la tienda"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="font-black text-xl text-neutral-400">
                      {getStoreInitials(storeConfig.storeName)}
                    </span>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="block text-xs font-bold text-neutral-700">
                      Logo de la tienda (PNG transparente o JPG)
                    </label>
                    {storeConfig.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setStoreConfig({ ...storeConfig, logoUrl: '' })}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Quitar logo
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer flex items-center gap-1.5 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      Subir mi logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadStoreLogo}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={storeConfig.logoUrl || ''}
                      onChange={(e) => setStoreConfig({ ...storeConfig, logoUrl: e.target.value })}
                      placeholder="O pega la URL de tu logo..."
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-neutral-950"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Se mostrará en el encabezado, en la pestaña del navegador y en las tarjetas de Estados de WhatsApp.
                  </p>
                </div>
              </div>

              {/* IMAGEN DE FONDO DIFUMINADA */}
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block">
                      Fondo de la Página (Imagen Difuminada)
                    </label>
                    <p className="text-[11px] text-neutral-500">
                      Sube una foto de tu marca, local o textura para darle estilo al fondo de la tienda.
                    </p>
                  </div>
                  {storeConfig.backgroundImageUrl && (
                    <button
                      type="button"
                      onClick={() => setStoreConfig({ ...storeConfig, backgroundImageUrl: '' })}
                      className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                    >
                      Quitar fondo
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="w-full sm:w-28 h-20 rounded-xl bg-white border border-neutral-200 overflow-hidden relative flex items-center justify-center shrink-0">
                    {storeConfig.backgroundImageUrl ? (
                      <img
                        src={storeConfig.backgroundImageUrl}
                        alt="Vista previa fondo"
                        className="w-full h-full object-cover scale-110"
                        style={{
                          filter: `blur(${Math.round((Number(storeConfig.backgroundBlur ?? 10)) / 2)}px)`,
                          opacity: Math.min(1, Math.max(0.1, Number(storeConfig.backgroundOpacity ?? 25) / 100))
                        }}
                      />
                    ) : (
                      <span className="text-[11px] text-neutral-400 font-medium">Sin fondo</span>
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        Subir imagen de fondo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadBackgroundImage}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={storeConfig.backgroundImageUrl || ''}
                        onChange={(e) =>
                          setStoreConfig({ ...storeConfig, backgroundImageUrl: e.target.value })
                        }
                        placeholder="O pega la URL de una imagen..."
                        className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-neutral-950"
                      />
                    </div>
                  </div>
                </div>

                {storeConfig.backgroundImageUrl && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200/70">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-600 mb-1">
                        <span>Nivel de difuminado (Blur)</span>
                        <span className="font-mono text-neutral-900">
                          {storeConfig.backgroundBlur ?? 10}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="24"
                        value={storeConfig.backgroundBlur ?? 10}
                        onChange={(e) =>
                          setStoreConfig({
                            ...storeConfig,
                            backgroundBlur: Number(e.target.value)
                          })
                        }
                        className="w-full accent-neutral-950 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-600 mb-1">
                        <span>Intensidad / Opacidad</span>
                        <span className="font-mono text-neutral-900">
                          {storeConfig.backgroundOpacity ?? 25}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="75"
                        value={storeConfig.backgroundOpacity ?? 25}
                        onChange={(e) =>
                          setStoreConfig({
                            ...storeConfig,
                            backgroundOpacity: Number(e.target.value)
                          })
                        }
                        className="w-full accent-neutral-950 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* MARCA DE AGUA AUTOMÁTICA EN FOTOS DE PLAYERAS */}
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block">
                      Marca de Agua en Fotos de Playeras
                    </label>
                    <p className="text-[11px] text-neutral-500">
                      Estampa automáticamente tu logo y nombre de negocio en cada foto nueva que subas.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-700 shrink-0">
                    <input
                      type="checkbox"
                      checked={storeConfig.watermarkEnabled !== false}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, watermarkEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-neutral-950 rounded"
                    />
                    Activar
                  </label>
                </div>

                {storeConfig.watermarkEnabled !== false && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200/70">
                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-600 mb-1.5">
                        Posición de la marca de agua
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'corner', label: 'Esquina' },
                          { id: 'center', label: 'Centro' },
                          { id: 'both', label: 'Ambos' }
                        ].map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() =>
                              setStoreConfig({ ...storeConfig, watermarkPosition: pos.id })
                            }
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                              (storeConfig.watermarkPosition || 'both') === pos.id
                                ? 'bg-neutral-950 text-white border-neutral-950'
                                : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500'
                            }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-600 mb-1">
                        <span>Visibilidad / Opacidad</span>
                        <span className="font-mono text-neutral-900">
                          {storeConfig.watermarkOpacity ?? 35}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="75"
                        value={storeConfig.watermarkOpacity ?? 35}
                        onChange={(e) =>
                          setStoreConfig({
                            ...storeConfig,
                            watermarkOpacity: Number(e.target.value)
                          })
                        }
                        className="w-full accent-neutral-950 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Nombre de la Tienda (visible arriba)
                  </label>
                  <input
                    type="text"
                    value={storeConfig.storeName}
                    onChange={(e) => setStoreConfig({ ...storeConfig, storeName: e.target.value })}
                    placeholder="Ej. MI MARCA TEES"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Subtítulo / Eslogan (debajo del nombre)
                  </label>
                  <input
                    type="text"
                    value={storeConfig.storeSlogan || ''}
                    onChange={(e) => setStoreConfig({ ...storeConfig, storeSlogan: e.target.value })}
                    placeholder="Ej. Envíos a todo México · Calidad Premium"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    WhatsApp (52 + 10 dígitos)
                  </label>
                  <input
                    type="text"
                    value={storeConfig.whatsappNumber}
                    onChange={(e) =>
                      setStoreConfig({ ...storeConfig, whatsappNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Mínimo de piezas para Oferta
                  </label>
                  <input
                    type="number"
                    min="2"
                    value={storeConfig.wholesaleMinQty}
                    onChange={(e) =>
                      setStoreConfig({
                        ...storeConfig,
                        wholesaleMinQty: Math.max(2, Number(e.target.value) || 3)
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    Costo de envío (MXN, 0 = Gratis)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={storeConfig.shippingCost}
                    onChange={(e) =>
                      setStoreConfig({
                        ...storeConfig,
                        shippingCost: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                  />
                </div>
              </div>

              {/* BANNER DE PROMOCIONES DE TEMPORADA */}
              <div className="pt-4 border-t border-neutral-200 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Banner de Ofertas / Promociones de Temporada
                    </h4>
                    <p className="text-[11px] text-neutral-500">
                      Cambia el aviso superior según la temporada (Navidad, Buen Fin, 2x1, etc.).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-700 shrink-0">
                    <input
                      type="checkbox"
                      checked={storeConfig.promoEnabled !== false}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, promoEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-neutral-950 rounded"
                    />
                    Mostrar banner
                  </label>
                </div>

                {storeConfig.promoEnabled !== false && (
                  <div className="space-y-3 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Título de la promoción (en negritas)
                      </label>
                      <input
                        type="text"
                        value={storeConfig.promoTitle || ''}
                        onChange={(e) =>
                          setStoreConfig({ ...storeConfig, promoTitle: e.target.value })
                        }
                        placeholder="Ej. ¡Promoción Navideña! / ¡Oferta de Buen Fin!"
                        className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1">
                        Descripción de la oferta
                      </label>
                      <textarea
                        rows={2}
                        value={storeConfig.promoText || ''}
                        onChange={(e) =>
                          setStoreConfig({ ...storeConfig, promoText: e.target.value })
                        }
                        placeholder="Ej. Llévate 3 playeras o más con descuento automático + envío gratis en compras mayores a $1,200."
                        className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                        Color del banner
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {Object.entries(PROMO_THEMES).map(([key, theme]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setStoreConfig({ ...storeConfig, promoColor: key })}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${theme.bg} ${
                              (storeConfig.promoColor || 'neutral') === key
                                ? 'border-blue-500 scale-[1.02] shadow-sm'
                                : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                          >
                            {theme.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* GESTIÓN DE CATEGORÍAS DEL CATÁLOGO */}
              <div className="pt-4 border-t border-neutral-200 space-y-3">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-neutral-700" />
                    Categorías del Catálogo
                  </h4>
                  <p className="text-[11px] text-neutral-500">
                    Agrega nuevas categorías o edita el nombre de las existentes (las playeras con ese nombre se actualizan automáticamente).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="Ej. Manga Larga, Polo, Sudaderas..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-neutral-950"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-4 py-2 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar
                  </button>
                </div>

                <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50/70 overflow-hidden">
                  {categoriesList.map((cat, idx) => {
                    const isEditing = editingCategoryIndex === idx;
                    const countInCat = products.filter((p) => p.category === cat).length;

                    return (
                      <div
                        key={`${cat}-${idx}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={editingCategoryValue}
                              onChange={(e) => setEditingCategoryValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleRenameCategory(idx);
                                } else if (e.key === 'Escape') {
                                  setEditingCategoryIndex(null);
                                  setEditingCategoryValue('');
                                }
                              }}
                              autoFocus
                              className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-950 text-xs font-semibold focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleRenameCategory(idx)}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                              title="Guardar nombre"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryIndex(null);
                                setEditingCategoryValue('');
                              }}
                              className="p-1.5 rounded-lg bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                              title="Cancelar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm font-semibold text-neutral-900 truncate">
                                {cat}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-500">
                                {countInCat} {countInCat === 1 ? 'modelo' : 'modelos'}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryIndex(idx);
                                  setEditingCategoryValue(cat);
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 flex items-center gap-1"
                                title="Renombrar categoría"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Editar
                              </button>
                              {categoriesList.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat)}
                                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  title="Eliminar categoría"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Datos de Pago para Clientes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      Banco (SPEI)
                    </label>
                    <input
                      type="text"
                      value={storeConfig.bankName || ''}
                      onChange={(e) => setStoreConfig({ ...storeConfig, bankName: e.target.value })}
                      placeholder="Ej. BBVA / Nu / Banorte"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      Titular de la cuenta
                    </label>
                    <input
                      type="text"
                      value={storeConfig.bankHolder || ''}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, bankHolder: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      CLABE Interbancaria (18 dígitos)
                    </label>
                    <input
                      type="text"
                      value={storeConfig.bankClabe || ''}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, bankClabe: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-600 mb-1">
                      Enlace de Pago con Tarjeta (Mercado Pago, Clip, Stripe, PayPal)
                    </label>
                    <input
                      type="url"
                      value={storeConfig.paymentLinkUrl || ''}
                      onChange={(e) =>
                        setStoreConfig({ ...storeConfig, paymentLinkUrl: e.target.value })
                      }
                      placeholder="https://link.mercadopago.com.mx/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleResetDemoData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar demo
                </button>

                <button
                  type="button"
                  onClick={handleSaveStoreConfig}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800"
                >
                  <Check className="w-3.5 h-3.5" />
                  Guardar configuración
                </button>
              </div>
            </section>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* CARRITO LATERAL DESLIZABLE (CON MAYOREO AUTOMÁTICO Y CHECKOUT)       */}
      {/* ==================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-neutral-950" />
                <h2 className="font-bold text-neutral-950">
                  Tu Carrito ({cartSummary.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length > 0 && (
              <div
                className={`px-5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                  cartSummary.isWholesale
                    ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-b border-amber-200'
                }`}
              >
                <Tag className="w-3.5 h-3.5 shrink-0" />
                {cartSummary.isWholesale ? (
                  <span>
                    ¡Oferta de {wholesaleMinQty}+ piezas activada! Estás ahorrando{' '}
                    <strong>{formatMXN(cartSummary.savings)}</strong>.
                  </span>
                ) : (
                  <span>
                    Agrega <strong>{cartSummary.missingForWholesale} prenda(s) más</strong> para
                    activar el precio de oferta.
                  </span>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-neutral-500">
                  <ShoppingBag className="w-12 h-12 text-neutral-300" />
                  <p className="text-sm font-medium text-neutral-800">Tu carrito está vacío</p>
                  <p className="text-xs max-w-xs">
                    Agrega tus playeras favoritas del catálogo para confirmar tu pedido y pagar.
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  if (!prod) return null;
                  const variant = prod.variants?.find((v) => v.colorName === item.colorName);
                  const unitPrice =
                    cartSummary.isWholesale &&
                    Number(prod.wholesalePrice) > 0 &&
                    Number(prod.wholesalePrice) < Number(prod.price)
                      ? Number(prod.wholesalePrice)
                      : Number(prod.price);
                  const thumb = variant?.imageUrl || prod.imageUrl;

                  return (
                    <div
                      key={`${item.productId}-${item.colorName}-${item.size}`}
                      className="flex gap-3 p-3 rounded-xl border border-neutral-200 bg-neutral-50/50"
                    >
                      <div className="w-16 h-16 rounded-lg bg-white border border-neutral-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {thumb ? (
                          <img src={thumb} alt={prod.name} className="w-full h-full object-cover" />
                        ) : (
                          <TShirtSVG
                            color={item.colorHex}
                            category={prod.category}
                            className="w-14 h-14"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-neutral-900 truncate">
                          {prod.name}
                        </h4>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          {item.colorName} · Talla <strong>{item.size}</strong>
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-sm text-neutral-950">
                              {formatMXN(unitPrice * item.quantity)}
                            </span>
                            {unitPrice < prod.price && (
                              <span className="ml-1.5 text-[11px] text-neutral-400 line-through">
                                {formatMXN(prod.price * item.quantity)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 bg-white border border-neutral-200 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(item, -1)}
                              className="w-6 h-6 rounded flex items-center justify-center hover:bg-neutral-100"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(item, 1)}
                              className="w-6 h-6 rounded flex items-center justify-center hover:bg-neutral-100"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-neutral-200 bg-neutral-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600 font-medium">Subtotal</span>
                  <span className="text-xl font-black text-neutral-950">
                    {formatMXN(cartSummary.subtotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <CreditCard className="w-4 h-4" />
                  Confirmar Pedido y Pagar
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODALES Y NOTIFICACIONES                                             */}
      {/* ==================================================================== */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        hasExistingAdmin={hasExistingAdmin}
        usersLoaded={usersLoaded}
        onAuthSuccess={(msg) => showToast(msg)}
      />

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        initialProduct={editingProduct}
        onSave={handleSaveProduct}
        categories={categoriesList}
        storeConfig={storeConfig}
      />

      <SizeGuideModal
        isOpen={Boolean(sizeGuideCategory)}
        onClose={() => setSizeGuideCategory(null)}
        category={sizeGuideCategory}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        products={products}
        storeConfig={storeConfig}
        isWholesaleActive={cartSummary.isWholesale}
        cartSummary={cartSummary}
        onOrderCreated={() => setCart([])}
        onShowToast={showToast}
      />

      <QuickScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        products={products}
        onAdjustStock={(pid, color, sz, delta) =>
          handleAdjustStock(pid, color, sz, delta, 'Escáner SKU')
        }
        onShowToast={showToast}
      />

      <MerchandiseEntryModal
        isOpen={isEntryModalOpen}
        onClose={() => setIsEntryModalOpen(false)}
        products={products}
        onSubmitEntry={handleMerchandiseEntry}
        categories={categoriesList}
        storeConfig={storeConfig}
      />

      <PrintLabelsModal
        isOpen={Boolean(printLabelsData)}
        onClose={() => setPrintLabelsData(null)}
        data={printLabelsData}
        storeConfig={storeConfig}
        onShowToast={showToast}
      />

      <PaymentProofModal
        isOpen={isProofModalOpen}
        onClose={() => setIsProofModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Visor en grande del comprobante de pago (Admin) */}
      {viewingProof && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingProof(null)}
        >
          <div
            className="bg-white rounded-2xl border border-neutral-200 max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
              <div>
                <h3 className="font-bold text-sm text-neutral-950 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-blue-600" />
                  Comprobante — <span className="font-mono">{viewingProof.folio}</span>
                </h3>
                <p className="text-[11px] text-neutral-500">
                  {viewingProof.senderName ? `${viewingProof.senderName} · ` : ''}
                  {formatDateTime(viewingProof.createdAt)}
                  {viewingProof.reference ? ` · Ref: ${viewingProof.reference}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingProof(null)}
                className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-neutral-100 overflow-y-auto flex items-center justify-center">
              <img
                src={viewingProof.proofImageUrl}
                alt={`Comprobante ${viewingProof.folio}`}
                className="max-h-[70vh] w-auto rounded-xl shadow-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-neutral-200 max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-neutral-950">¿Eliminar playera?</h3>
            </div>
            <p className="text-sm text-neutral-600">
              Se eliminará <strong>{deleteTarget.name}</strong> y todas sus variantes del catálogo y
              del inventario.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-neutral-950 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
