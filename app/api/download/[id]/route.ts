import { NextRequest, NextResponse } from 'next/server';

/* ──────────────────────────────────────────────────
   Product-to-file mapping (imported from store data)
   ────────────────────────────────────────────────── */
const FILE_MAP: Record<string, { fileId: string; title: string; type: string }> = {
  'dp-1':  { fileId: '12hNZB8KK3SAAwpCS2hRnYyOBKNTfYUg9', title: 'Alphabets Coloring Book', type: 'PDF' },
  'dp-2':  { fileId: '12kMsdEsPCQIRw2_HZuPAfzOY8ubmxzBk', title: 'Animal Alphabet Tracing and Coloring Book', type: 'PDF' },
  'dp-3':  { fileId: '13ST-VkW1cvlqiN9D4W7UlYuB5RyXATX2', title: 'Pink Unicorn Coloring Book', type: 'PDF' },
  'dp-4':  { fileId: '13bqOHYPszj_b_l82mY5E4cZCEp9j5CjC', title: 'Positive Affirmations Coloring Book for Kids', type: 'PDF' },
  'dp-5':  { fileId: '13cK3JuD_ssZ8m7fPvLriVuDrMWmIMvIa', title: 'Kids Safety and Health Coloring Books', type: 'PDF' },
  'dp-6':  { fileId: '14goxiwfO1V7oLhhdry_gH5BnowTn1Rep', title: 'Symmetry Coloring Book', type: 'PDF' },
  'dp-7':  { fileId: '15L5kPSNBlv7gfP5UT__Nmu-sZDax5Ern', title: 'Sports Coloring Book', type: 'PDF' },
  'dp-8':  { fileId: '13zNuDYHAvgxOorao9BKFGiPrSN7DkbRP', title: 'Moana Printable Activity Book', type: 'PDF' },
  'dp-9':  { fileId: '14C2ahF6O5U2FHG7zXMq9n0rufvsSLUcR', title: 'Alice in Wonderland', type: 'PDF' },
  'dp-10': { fileId: '14-emL47Z-0mQCfHAtIQkfa5I_kHacWp0', title: 'Beauty and the Beast Notebook Covers', type: 'PDF' },
  'dp-11': { fileId: '14Ilvn53vyL-lUpoqEeFqQ0kW8HnNkT3N', title: 'Peter Pan', type: 'PDF' },
  'dp-12': { fileId: '14FYA6UOF-pmHGSYK6cc4quK5FBDVYQGm', title: 'Pinocchio', type: 'PDF' },
  'dp-13': { fileId: '14Ml5-E8hxNinfzCBVTumJfRJTeUCgkNr', title: 'Winnie the Pooh - The Honey Tree', type: 'PDF' },
  'dp-14': { fileId: '14_KBeru-gryp3MngYYeN7d6slShbWKt1', title: 'The Little Mermaid', type: 'PDF' },
  'dp-15': { fileId: '14viw-tjM6sMJpNAQL_IBOHNPYew-DTJu', title: 'Snow White and the Seven Dwarfs', type: 'PDF' },
  'dp-16': { fileId: '149-9C075bG_ILblNUi-fs_q3JQ1cW93d', title: 'Sleeping Beauty', type: 'PDF' },
  'dp-17': { fileId: '14R9eTTROvXI4DbB4gA-SqkUSrio0FCQH', title: 'Mulan', type: 'PDF' },
  'dp-18': { fileId: '15JJ2hBIolHVP98VoPcKUsnxh8cdxwR0x', title: 'An Introduction to Philippine History', type: 'PDF' },
  'dp-19': { fileId: '15gbkkGXU3IgYldZsN2u1sor8GvuRW3VV', title: 'Readings in Philippine History', type: 'PDF' },
  'dp-20': { fileId: '15QVm6_-ezbi1Fm-5QkdjoRg2z4NERndY', title: 'Knowledge and Pacification', type: 'PDF' },
  'dp-21': { fileId: '15bhP-MEqB-xCBfS75MwcuZP3BixmHNAl', title: 'Zoology - Miller and Harley', type: 'PDF' },
  'dp-22': { fileId: '15QIr1MskKTMaFpXHOncHuR7O36N1jnFK', title: 'Academic Course Material', type: 'PDF' },
  'dp-23': { fileId: '153J0qiatX_zxAg9KMUB8zxEfNAG8wpC9', title: 'Small Steps to Great Parenting', type: 'EPUB' },
  'dp-24': { fileId: '158bYXtIoA_SPwK6R1qyUM6Nk4e3ZiOTk', title: 'The First Year Is Survival', type: 'EPUB' },
  'dp-25': { fileId: '15E9j3ggXLvH4mSawTJALILJDNqncOFQY', title: 'The Whole-Brain Child', type: 'PDF' },
};

/**
 * GET /api/download/[id]
 *
 * Proxies a file download from Google Drive, streaming it to the client
 * with a proper Content-Disposition header so the browser triggers a save dialog.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const entry = FILE_MAP[id];

  if (!entry) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  const ext = entry.type === 'EPUB' ? 'epub' : 'pdf';
  const mimeType = entry.type === 'EPUB' ? 'application/epub+zip' : 'application/pdf';
  const fileName = `${entry.title}.${ext}`;

  // Google Drive direct download URL
  const driveUrl = `https://drive.google.com/uc?export=download&id=${entry.fileId}`;

  try {
    const driveRes = await fetch(driveUrl, { redirect: 'follow' });

    if (!driveRes.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch file from source' },
        { status: 502 }
      );
    }

    // For large files, Google Drive may return an HTML page with a confirmation link.
    // Check content-type to detect this and extract the confirmation URL.
    const contentType = driveRes.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      // Large file — Google shows a virus scan warning page.
      // Construct a confirmed download URL.
      const confirmUrl = `https://drive.google.com/uc?export=download&id=${entry.fileId}&confirm=t`;
      const confirmedRes = await fetch(confirmUrl, { redirect: 'follow' });

      if (!confirmedRes.ok || !confirmedRes.body) {
        return NextResponse.json(
          { error: 'Failed to fetch file from source' },
          { status: 502 }
        );
      }

      return new NextResponse(confirmedRes.body, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
      });
    }

    if (!driveRes.body) {
      return NextResponse.json(
        { error: 'Empty response from source' },
        { status: 502 }
      );
    }

    return new NextResponse(driveRes.body, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Download proxy failed' },
      { status: 500 }
    );
  }
}
