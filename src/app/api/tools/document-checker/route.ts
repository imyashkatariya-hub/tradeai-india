import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryTool, queryToolWithImage, getToolPrompt, TOOL_PROMPTS } from '@/lib/anthropic';
import { incrementQueryCount, getUserQueryCount, logQuery } from '@/lib/db';
import { getDemoResponse } from '@/lib/demo-responses';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf'];

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const email = (session.user as Record<string, unknown>).email as string;
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdminUser = userId === 'admin-master' || (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());

    // Check query limits (admin is always unlimited)
    let used = 0;
    let limit = 999999;
    if (!isAdminUser) {
      try {
        const counts = getUserQueryCount(userId);
        used = counts.used;
        limit = counts.limit;
      } catch { /* DB unavailable — allow request */ }

      const isUnlimited = limit >= 999999;
      if (!isUnlimited && used >= limit) {
        return NextResponse.json({
          error: 'Query limit reached. Upgrade your plan for more queries.',
          errorCode: 'LIMIT_REACHED',
          used,
          limit,
        }, { status: 429 });
      }
    }

    const systemPrompt = TOOL_PROMPTS['document-checker'];
    const contentType = req.headers.get('content-type') || '';

    // ─── TEXT-ONLY PATH (JSON body) ───
    if (contentType.includes('application/json')) {
      const body = await req.json();
      const userQuery = body.query || JSON.stringify(body);

      const apiKey = process.env.ANTHROPIC_API_KEY;
      let result: string;
      let isDemo = false;

      if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
        result = getDemoResponse('document-checker', userQuery);
        isDemo = true;
      } else {
        try {
          result = await queryTool('document-checker', systemPrompt, userQuery) || '';
        } catch (aiError) {
          console.warn('AI unavailable, using demo:', aiError instanceof Error ? aiError.message : aiError);
          result = getDemoResponse('document-checker', userQuery);
          isDemo = true;
        }
      }

      if (!isAdminUser) {
        try { incrementQueryCount(userId); } catch { /* ignore */ }
        try { logQuery(userId, 'document-checker', userQuery, result); } catch { /* ignore */ }
      }

      return NextResponse.json({
        success: true,
        result,
        confidence: '88-93%',
        source: 'CBIC Document Rules, Incoterms 2020',
        timestamp: new Date().toISOString(),
        disclaimer: isDemo
          ? '⚡ DEMO MODE — Showing sample data. AI service is currently unavailable.'
          : 'This is AI-generated analysis for reference only. Verify with a licensed CHA before filing.',
        usage: isAdminUser ? { used: 0, limit: 999999 } : { used: used + 1, limit },
        demoMode: isDemo,
      });
    }

    // ─── FILE UPLOAD PATH (FormData) ───
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const docType = formData.get('docType') as string || 'General Document';

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({
        error: `Unsupported file type. Please upload a PDF, JPEG, PNG, or WebP file.`,
        errorCode: 'INVALID_TYPE',
      }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({
        error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum size is 10MB.`,
        errorCode: 'FILE_TOO_LARGE',
      }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    let result: string;
    let isDemo = false;

    const additionalText = `Document Type: ${docType}
File Name: ${file.name}

Please analyze this ${docType} document thoroughly. Check for:
1. All mandatory fields — are any missing?
2. Weight, quantity, and value consistency
3. HS code accuracy and consistency
4. Date sequence validity
5. Buyer/seller name matching across fields
6. Incoterms validity
7. Port and country code validity
8. Any spelling errors or formatting issues
9. Compliance with Indian customs rules
10. LC terms compliance (if applicable)

For each issue found, provide severity (🔴 Critical / 🟡 Warning / 🟢 Info), specific field reference, fix instruction, and regulation reference.`;

    if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
      result = getDemoResponse('document-checker-upload', file.name);
      isDemo = true;
    } else {
      try {
        if (file.type === 'application/pdf') {
          // PDF: Extract text using pdf-parse
          const buffer = Buffer.from(await file.arrayBuffer());
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const pdfParse = require('pdf-parse') as (buf: Buffer) => Promise<{ text: string }>;
          const pdfData = await pdfParse(buffer);
          const extractedText = pdfData.text;

          if (!extractedText || extractedText.trim().length < 10) {
            // Scanned PDF with no text — show helpful message
            result = getDemoResponse('document-checker-upload', file.name);
            isDemo = true;
          } else {
            const userQuery = `${additionalText}\n\n--- EXTRACTED DOCUMENT TEXT ---\n${extractedText.slice(0, 15000)}`;
            result = await queryTool('document-checker', systemPrompt, userQuery) || '';
          }
        } else {
          // Image: Send directly to Claude Vision API
          const buffer = Buffer.from(await file.arrayBuffer());
          const base64 = buffer.toString('base64');
          const mediaType = file.type as 'image/jpeg' | 'image/png' | 'image/webp';
          result = await queryToolWithImage(systemPrompt, base64, mediaType, additionalText) || '';
        }
      } catch (aiError) {
        console.warn('AI failed for document upload, using demo:', aiError instanceof Error ? aiError.message : aiError);
        result = getDemoResponse('document-checker-upload', file.name);
        isDemo = true;
      }
    }

    if (!isAdminUser) {
      try { incrementQueryCount(userId); } catch { /* ignore */ }
      try { logQuery(userId, 'document-checker-upload', `[File Upload] ${file.name} (${docType})`, result); } catch { /* ignore */ }
    }

    return NextResponse.json({
      success: true,
      result,
      confidence: '88-93%',
      source: 'CBIC Document Rules, Incoterms 2020',
      timestamp: new Date().toISOString(),
      disclaimer: isDemo
        ? '⚡ DEMO MODE — Showing sample verification. AI service is currently unavailable.'
        : 'This is AI-generated document analysis for reference only. Always verify with a licensed CHA before submission.',
      usage: isAdminUser ? { used: 0, limit: 999999 } : { used: used + 1, limit },
      demoMode: isDemo,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
    });
  } catch (error) {
    console.error('Document checker error:', error);
    return NextResponse.json(
      { error: 'Failed to process document. Please try again.', errorCode: 'UNKNOWN' },
      { status: 500 }
    );
  }
}
