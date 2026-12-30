import { decryptSecret } from './crypto';
import { formatCurrency } from './format';

export interface SocialPublishResult {
  platform: 'facebook' | 'instagram' | 'tiktok';
  status: 'posted' | 'skipped' | 'error';
  message: string;
  postId?: string;
}

export interface ProductAdvertPayload {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price: number | null;
  currency: string;
  priceOnRequest: boolean;
  imageUrl: string;
  imageUrls?: string[];
}

export interface SocialSettingsRecord {
  studioName: string;
  whatsappNumber: string;
  facebookPageId: string;
  facebookAccessTokenEnc: string;
  facebookAutoPost: boolean;
  instagramAccountId: string;
  instagramAccessTokenEnc: string;
  instagramAutoPost: boolean;
  tiktokAccessTokenEnc: string;
  tiktokAutoPost: boolean;
}

function buildAdvertCaption(product: ProductAdvertPayload, studioName: string): string {
  const priceText =
    product.priceOnRequest || product.price === null
      ? 'Price on Request'
      : formatCurrency(product.price, product.currency);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://int-design-lovat.vercel.app';
  return [
    `New Arrival from ${studioName}: ${product.name}`,
    `Category: ${product.category} | ${priceText}`,
    '',
    product.description,
    '',
    `Explore & order: ${siteUrl}/#catalogue`,
  ].join('\n');
}

function isPublicHttpUrl(url?: string): boolean {
  return Boolean(url && (url.startsWith('https://') || url.startsWith('http://')));
}

async function postToFacebook(
  product: ProductAdvertPayload,
  caption: string,
  settings: SocialSettingsRecord
): Promise<SocialPublishResult> {
  if (!settings.facebookAutoPost) {
    return { platform: 'facebook', status: 'skipped', message: 'Auto-post disabled.' };
  }
  const token = settings.facebookAccessTokenEnc
    ? decryptSecret(settings.facebookAccessTokenEnc)
    : '';
  if (!settings.facebookPageId || !token) {
    return {
      platform: 'facebook',
      status: 'skipped',
      message: 'Missing Facebook Page ID or access token.',
    };
  }

  try {
    const primaryImage = product.imageUrls?.[0] || product.imageUrl;
    const endpoint = isPublicHttpUrl(primaryImage)
      ? `https://graph.facebook.com/v21.0/${encodeURIComponent(settings.facebookPageId)}/photos`
      : `https://graph.facebook.com/v21.0/${encodeURIComponent(settings.facebookPageId)}/feed`;

    const body = isPublicHttpUrl(primaryImage)
      ? { url: primaryImage, caption, access_token: token }
      : { message: caption, access_token: token };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    return {
      platform: 'facebook',
      status: 'posted',
      message: 'Published advert to Facebook Page.',
      postId: String(data.id || data.post_id || ''),
    };
  } catch (err: any) {
    return {
      platform: 'facebook',
      status: 'error',
      message: err?.message || 'Facebook post failed.',
    };
  }
}

async function postToInstagram(
  product: ProductAdvertPayload,
  caption: string,
  settings: SocialSettingsRecord
): Promise<SocialPublishResult> {
  if (!settings.instagramAutoPost) {
    return { platform: 'instagram', status: 'skipped', message: 'Auto-post disabled.' };
  }
  const token = settings.instagramAccessTokenEnc
    ? decryptSecret(settings.instagramAccessTokenEnc)
    : '';
  if (!settings.instagramAccountId || !token) {
    return {
      platform: 'instagram',
      status: 'skipped',
      message: 'Missing Instagram Business Account ID or access token.',
    };
  }

  const primaryImage = product.imageUrls?.[0] || product.imageUrl;
  if (!isPublicHttpUrl(primaryImage)) {
    return {
      platform: 'instagram',
      status: 'error',
      message: 'Instagram Graph API requires a public HTTPS image URL.',
    };
  }

  try {
    const createRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(settings.instagramAccountId)}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: primaryImage,
          caption,
          access_token: token,
        }),
      }
    );
    const createData = await createRes.json();
    if (!createRes.ok || !createData.id) {
      throw new Error(createData.error?.message || `Media container error (${createRes.status})`);
    }

    const publishRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(settings.instagramAccountId)}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: createData.id,
          access_token: token,
        }),
      }
    );
    const publishData = await publishRes.json();
    if (!publishRes.ok || publishData.error) {
      throw new Error(publishData.error?.message || `Publish error (${publishRes.status})`);
    }

    return {
      platform: 'instagram',
      status: 'posted',
      message: 'Published advert to Instagram.',
      postId: String(publishData.id || ''),
    };
  } catch (err: any) {
    return {
      platform: 'instagram',
      status: 'error',
      message: err?.message || 'Instagram post failed.',
    };
  }
}

async function postToTikTok(
  product: ProductAdvertPayload,
  caption: string,
  settings: SocialSettingsRecord
): Promise<SocialPublishResult> {
  if (!settings.tiktokAutoPost) {
    return { platform: 'tiktok', status: 'skipped', message: 'Auto-post disabled.' };
  }
  const token = settings.tiktokAccessTokenEnc
    ? decryptSecret(settings.tiktokAccessTokenEnc)
    : '';
  if (!token) {
    return {
      platform: 'tiktok',
      status: 'skipped',
      message: 'Missing TikTok access token.',
    };
  }

  const imageList = (product.imageUrls && product.imageUrls.length > 0
    ? product.imageUrls
    : [product.imageUrl]
  ).filter(isPublicHttpUrl);

  if (imageList.length === 0) {
    return {
      platform: 'tiktok',
      status: 'error',
      message: 'TikTok Photo Post API requires public HTTPS image URLs.',
    };
  }

  try {
    const res = await fetch('https://open.tiktokapis.com/v2/post/publish/content/init/', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        post_info: {
          title: product.name.slice(0, 90),
          description: caption.slice(0, 2000),
          privacy_level: 'PUBLIC_TO_EVERYONE',
        },
        source_info: {
          source: 'PULL_FROM_URL',
          photo_cover_index: 0,
          photo_images: imageList.slice(0, 10),
        },
        post_mode: 'DIRECT_POST',
        media_type: 'PHOTO',
      }),
    });
    const data = await res.json();
    if (!res.ok || (data.error && data.error.code && data.error.code !== 'ok')) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    return {
      platform: 'tiktok',
      status: 'posted',
      message: 'Published photo advert to TikTok.',
      postId: String(data.data?.publish_id || ''),
    };
  } catch (err: any) {
    return {
      platform: 'tiktok',
      status: 'error',
      message: err?.message || 'TikTok post failed.',
    };
  }
}

export async function publishProductToSocials(
  product: ProductAdvertPayload,
  settings: SocialSettingsRecord | null
): Promise<SocialPublishResult[]> {
  if (!settings) return [];
  const caption = buildAdvertCaption(product, settings.studioName || 'Aurelia Interiors');

  const results = await Promise.all([
    postToFacebook(product, caption, settings),
    postToInstagram(product, caption, settings),
    postToTikTok(product, caption, settings),
  ]);

  return results;
}
