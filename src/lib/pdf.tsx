import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, renderToBuffer } from '@react-pdf/renderer';

export interface PdfLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PdfDocumentData {
  docType: 'QUOTE' | 'INVOICE';
  docNumber: string;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  clientAddress?: string | null;
  issueDate: string;
  dueDate?: string | null;
  status: string;
  taxRate: number;
  discount: number;
  notes?: string | null;
  terms?: string | null;
  items: PdfLineItem[];
}

export interface PdfBranding {
  studioName: string;
  slogan?: string;
  address?: string;
  contactPhone?: string;
  contactEmail?: string;
  taxPin?: string;
  currency: string;
  logoUrl?: string;
  pdfAccentColor: string;
  pdfFooterNote?: string;
}

function fmtMoney(n: number, currency: string): string {
  return `${currency} ${n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function StudioPdfDocument({
  data,
  branding,
}: {
  data: PdfDocumentData;
  branding: PdfBranding;
}) {
  const validAccent = /^#[0-9A-Fa-f]{3,8}$/.test(branding.pdfAccentColor || '')
    ? branding.pdfAccentColor
    : '#D4AF37';
  const accent = validAccent;
  const currency = branding.currency || 'KES';

  const subtotal = data.items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const discountAmt = Math.max(0, Number(data.discount) || 0);
  const taxableBase = Math.max(0, subtotal - discountAmt);
  const taxRate = Math.max(0, Number(data.taxRate) || 0);
  const taxAmt = (taxableBase * taxRate) / 100;
  const grandTotal = taxableBase + taxAmt;

  const styles = StyleSheet.create({
    page: {
      padding: 34,
      fontSize: 9.5,
      fontFamily: 'Helvetica',
      color: '#18181B',
      backgroundColor: '#FFFFFF',
    },
    header: {
      backgroundColor: '#0A0A0A',
      padding: 20,
      borderRadius: 4,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 18,
      borderBottomWidth: 3,
      borderBottomColor: accent,
    },
    brandBlock: {
      maxWidth: '58%',
    },
    logo: {
      width: 44,
      height: 44,
      objectFit: 'contain',
      marginBottom: 6,
    },
    studioName: {
      fontSize: 16,
      fontFamily: 'Helvetica-Bold',
      color: accent,
      letterSpacing: 1.2,
      marginBottom: 4,
    },
    brandMeta: {
      fontSize: 8.5,
      color: '#D4D4D8',
      lineHeight: 1.45,
    },
    docTitleBlock: {
      alignItems: 'flex-end',
    },
    docTitle: {
      fontSize: 17,
      fontFamily: 'Helvetica-Bold',
      color: '#FFFFFF',
      letterSpacing: 1,
    },
    docNumber: {
      fontSize: 11,
      fontFamily: 'Helvetica-Bold',
      color: accent,
      marginTop: 4,
    },
    docMeta: {
      fontSize: 8.5,
      color: '#D4D4D8',
      marginTop: 3,
    },
    infoGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 16,
      marginBottom: 16,
    },
    infoBox: {
      flex: 1,
      backgroundColor: '#F5F2EB',
      padding: 12,
      borderRadius: 4,
      borderLeftWidth: 2.5,
      borderLeftColor: accent,
    },
    infoLabel: {
      fontSize: 7.5,
      fontFamily: 'Helvetica-Bold',
      textTransform: 'uppercase',
      color: '#71717A',
      marginBottom: 4,
      letterSpacing: 0.8,
    },
    infoName: {
      fontSize: 10.5,
      fontFamily: 'Helvetica-Bold',
      color: '#0A0A0A',
      marginBottom: 2,
    },
    infoLine: {
      fontSize: 8.5,
      color: '#3F3F46',
      lineHeight: 1.4,
    },
    table: {
      marginBottom: 14,
      borderWidth: 1,
      borderColor: '#E4E4E7',
      borderRadius: 4,
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: '#0A0A0A',
      color: '#FFFFFF',
      paddingVertical: 7,
      paddingHorizontal: 10,
      fontSize: 8,
      fontFamily: 'Helvetica-Bold',
      textTransform: 'uppercase',
    },
    tableRow: {
      flexDirection: 'row',
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderTopWidth: 1,
      borderTopColor: '#E4E4E7',
    },
    colDesc: { flex: 4.5 },
    colQty: { flex: 1, textAlign: 'center' },
    colPrice: { flex: 1.6, textAlign: 'right' },
    colTotal: { flex: 1.8, textAlign: 'right', fontFamily: 'Helvetica-Bold' },
    totalsWrap: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: 16,
    },
    totalsBox: {
      width: 225,
      backgroundColor: '#FAF9F6',
      borderWidth: 1,
      borderColor: '#E4E4E7',
      borderRadius: 4,
      padding: 10,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 3,
      fontSize: 9,
      color: '#3F3F46',
    },
    grandRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 6,
      marginTop: 4,
      borderTopWidth: 1.5,
      borderTopColor: accent,
      fontSize: 11,
      fontFamily: 'Helvetica-Bold',
      color: '#0A0A0A',
    },
    notesBox: {
      backgroundColor: '#F5F2EB',
      padding: 10,
      borderRadius: 4,
      marginBottom: 10,
    },
    notesTitle: {
      fontSize: 8,
      fontFamily: 'Helvetica-Bold',
      textTransform: 'uppercase',
      color: '#52525B',
      marginBottom: 3,
    },
    notesText: {
      fontSize: 8.5,
      color: '#27272A',
      lineHeight: 1.45,
    },
    footer: {
      marginTop: 'auto',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: '#E4E4E7',
      textAlign: 'center',
      fontSize: 8,
      color: '#71717A',
    },
  });

  const isAbsoluteLogo =
    branding.logoUrl &&
    (branding.logoUrl.startsWith('http://') ||
      branding.logoUrl.startsWith('https://') ||
      branding.logoUrl.startsWith('data:image/'));

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandBlock}>
            {isAbsoluteLogo && <Image src={branding.logoUrl!} style={styles.logo} />}
            <Text style={styles.studioName}>{branding.studioName}</Text>
            {branding.slogan ? <Text style={styles.brandMeta}>{branding.slogan}</Text> : null}
            {branding.address ? <Text style={styles.brandMeta}>{branding.address}</Text> : null}
            {(branding.contactPhone || branding.contactEmail) ? (
              <Text style={styles.brandMeta}>
                {[branding.contactPhone, branding.contactEmail].filter(Boolean).join('  |  ')}
              </Text>
            ) : null}
            {branding.taxPin ? <Text style={styles.brandMeta}>Tax / PIN: {branding.taxPin}</Text> : null}
          </View>

          <View style={styles.docTitleBlock}>
            <Text style={styles.docTitle}>
              {data.docType === 'QUOTE' ? 'OFFICIAL QUOTATION' : 'TAX INVOICE'}
            </Text>
            <Text style={styles.docNumber}>{data.docNumber}</Text>
            <Text style={styles.docMeta}>Issue Date: {data.issueDate}</Text>
            {data.dueDate ? <Text style={styles.docMeta}>Due / Valid Until: {data.dueDate}</Text> : null}
            <Text style={styles.docMeta}>Status: {data.status}</Text>
          </View>
        </View>

        {/* Client Details */}
        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Prepared For</Text>
            <Text style={styles.infoName}>{data.clientName}</Text>
            {data.clientAddress ? <Text style={styles.infoLine}>{data.clientAddress}</Text> : null}
            {data.clientPhone ? <Text style={styles.infoLine}>Tel: {data.clientPhone}</Text> : null}
            {data.clientEmail ? <Text style={styles.infoLine}>Email: {data.clientEmail}</Text> : null}
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Unit Price</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>
          {data.items.map((item, idx) => {
            const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
            return (
              <View key={idx} style={styles.tableRow}>
                <Text style={styles.colDesc}>{item.description}</Text>
                <Text style={styles.colQty}>{item.quantity}</Text>
                <Text style={styles.colPrice}>{fmtMoney(Number(item.unitPrice) || 0, currency)}</Text>
                <Text style={styles.colTotal}>{fmtMoney(lineTotal, currency)}</Text>
              </View>
            );
          })}
        </View>

        {/* Totals */}
        <View style={styles.totalsWrap}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Subtotal</Text>
              <Text>{fmtMoney(subtotal, currency)}</Text>
            </View>
            {discountAmt > 0 && (
              <View style={styles.totalRow}>
                <Text>Discount</Text>
                <Text>-{fmtMoney(discountAmt, currency)}</Text>
              </View>
            )}
            <View style={styles.totalRow}>
              <Text>Tax / VAT ({taxRate}%)</Text>
              <Text>{fmtMoney(taxAmt, currency)}</Text>
            </View>
            <View style={styles.grandRow}>
              <Text>Grand Total</Text>
              <Text>{fmtMoney(grandTotal, currency)}</Text>
            </View>
          </View>
        </View>

        {/* Notes & Terms */}
        {data.notes ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesTitle}>Notes</Text>
            <Text style={styles.notesText}>{data.notes}</Text>
          </View>
        ) : null}

        {data.terms ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesTitle}>Payment Terms</Text>
            <Text style={styles.notesText}>{data.terms}</Text>
          </View>
        ) : null}

        {/* Footer */}
        {branding.pdfFooterNote ? (
          <View style={styles.footer}>
            <Text>{branding.pdfFooterNote}</Text>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

async function resolveSafeLogoDataUri(logoUrl?: string): Promise<string | undefined> {
  if (!logoUrl) return undefined;
  const trimmed = logoUrl.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('data:image/')) {
    const match = trimmed.match(/^data:image\/(png|jpeg|jpg);base64,/i);
    return match ? trimmed : undefined;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(trimmed, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) return undefined;

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      let mime = '';
      if (contentType.includes('image/png')) mime = 'image/png';
      else if (contentType.includes('image/jpeg') || contentType.includes('image/jpg')) mime = 'image/jpeg';
      else return undefined;

      const arrayBuf = await res.arrayBuffer();
      return `data:${mime};base64,${Buffer.from(arrayBuf).toString('base64')}`;
    } catch {
      return undefined;
    }
  }

  return undefined;
}

export async function renderStudioPdfBuffer(
  data: PdfDocumentData,
  branding: PdfBranding
): Promise<Buffer> {
  const safeLogoUrl = await resolveSafeLogoDataUri(branding.logoUrl);
  const safeBranding: PdfBranding = {
    ...branding,
    logoUrl: safeLogoUrl,
  };

  try {
    const buf = await renderToBuffer(<StudioPdfDocument data={data} branding={safeBranding} />);
    return Buffer.from(buf);
  } catch (err) {
    if (safeBranding.logoUrl) {
      console.warn('PDF render failed with logo, retrying without logo:', err);
      const buf = await renderToBuffer(
        <StudioPdfDocument data={data} branding={{ ...safeBranding, logoUrl: undefined }} />
      );
      return Buffer.from(buf);
    }
    throw err;
  }
}
